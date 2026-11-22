from datetime import timedelta
from concurrent.futures import ThreadPoolExecutor
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import IntegrityError
from app.services import core as s
from app.schemas import BookingCreate, MaintenanceCreate
from app.errors import DomainError
from app.models import Booking, Maintenance, User
from app.auth import token
from app.database import Session
from app.main import app

def create(db,user,room,slot,participants=2):
    return s.create_booking(db,BookingCreate(room_id=room.id,start_time=slot[0],end_time=slot[1],participants=participants),user)
def code(expected, fn):
    with pytest.raises(DomainError) as exc: fn()
    assert exc.value.code==expected

def test_overlap_and_adjacent(db,setup,slot):
    u,r=setup
    create(db,u[0],r[0],slot)
    code('SLOT_TAKEN',lambda:create(db,u[1],r[0],slot))
    create(db,u[1],r[0],(slot[1],slot[1]+timedelta(hours=1)))
    code('USER_OVERLAP',lambda:create(db,u[0],r[1],slot))

def test_hold_expiration(db,setup,slot):
    u,r=setup;b=create(db,u[0],r[0],slot)
    b.hold_expires_at=s.now()-timedelta(seconds=1);db.commit()
    code('HOLD_EXPIRED',lambda:s.action(db,b.id,u[0],'confirm'))
    assert db.get(Booking,b.id).status=='expired'
    create(db,u[1],r[0],slot)

@pytest.mark.parametrize('room,user,expected',[(0,0,'approved'),(1,0,'pending'),(1,2,'approved')])
def test_confirm(db,setup,slot,room,user,expected):
    u,r=setup;b=create(db,u[user],r[room],slot)
    assert s.action(db,b.id,u[user],'confirm').status==expected

def test_coordinator_decision(db,setup,slot):
    u,r=setup;b=create(db,u[0],r[1],slot);s.action(db,b.id,u[0],'confirm')
    code('FORBIDDEN',lambda:s.action(db,b.id,u[3],'approve'))
    assert s.action(db,b.id,u[2],'reject','Indisponibil').decision_note=='Indisponibil'

@pytest.mark.parametrize('minutes',[29,241,-1])
def test_duration(db,setup,slot,minutes):
    u,r=setup
    code('DURATION_INVALID',lambda:create(db,u[0],r[0],(slot[0],slot[0]+timedelta(minutes=minutes))))
@pytest.mark.parametrize('minutes',[30,240])
def test_duration_boundaries(db,setup,slot,minutes):
    u,r=setup;assert create(db,u[0],r[0],(slot[0],slot[0]+timedelta(minutes=minutes))).id

def test_time_rules(db,setup,slot):
    u,r=setup
    for a,expected in [(s.now()-timedelta(hours=1),'IN_THE_PAST'),(s.now()+timedelta(days=15),'TOO_FAR_AHEAD'),(slot[0]-timedelta(hours=5),'OUTSIDE_HOURS')]:
        code(expected,lambda:s.validate_time(r[0],a,a+timedelta(minutes=30)))
    a=slot[0]
    while a.astimezone(__import__('zoneinfo').ZoneInfo('Europe/Bucharest')).weekday()!=5: a+=timedelta(days=1)
    code('OUTSIDE_HOURS',lambda:s.validate_time(r[0],a,a+timedelta(hours=1)))

def test_limit(db,setup,slot):
    u,r=setup
    for i in range(3): create(db,u[0],r[0],(slot[0]+timedelta(hours=i),slot[1]+timedelta(hours=i)))
    code('BOOKING_LIMIT_REACHED',lambda:create(db,u[0],r[1],(slot[0]+timedelta(hours=4),slot[1]+timedelta(hours=4))))

def test_cancel_deadline(db,setup,slot):
    u,r=setup;b=create(db,u[0],r[0],slot);s.action(db,b.id,u[0],'confirm')
    assert s.action(db,b.id,u[0],'cancel').status=='cancelled_by_user'
    b=create(db,u[0],r[0],slot);b.start_time=s.now()+timedelta(hours=1);b.end_time=b.start_time+timedelta(hours=1);b.status='approved';db.flush()
    code('CANCEL_TOO_LATE',lambda:s.action(db,b.id,u[0],'cancel'))
    b.status='held';assert s.action(db,b.id,u[0],'cancel').status=='cancelled_by_user'

@pytest.mark.parametrize('full,seats,allowed',[(True,0,True),(False,3,True),(False,4,False)])
def test_admin_cancel(db,setup,slot,full,seats,allowed):
    u,r=setup;b=create(db,u[0],r[0],slot);s.action(db,b.id,u[0],'confirm');db.info.clear()
    m=s.maintenance_create(db,MaintenanceCreate(room_id=r[0].id,start_time=slot[0],end_time=slot[1],is_full=full,seats_unavailable=seats),u[3])
    assert s.affected(db,m.id)[0]['cancellable']==allowed
    if allowed:
        assert s.admin_cancel(db,b.id,m.id,u[3]).status=='cancelled_by_admin'
        assert not db.info.get('notifications')
    else: code('ADMIN_CANCEL_NOT_ALLOWED',lambda:s.admin_cancel(db,b.id,m.id,u[3]))

@pytest.mark.parametrize('other_room,offset',[(True,0),(False,2)])
def test_admin_wrong_maintenance(db,setup,slot,other_room,offset):
    u,r=setup;b=create(db,u[0],r[0],slot);s.action(db,b.id,u[0],'confirm')
    m=s.maintenance_create(db,MaintenanceCreate(room_id=r[int(other_room)].id,start_time=slot[0]+timedelta(hours=offset),end_time=slot[1]+timedelta(hours=offset),is_full=True),u[3])
    code('ADMIN_CANCEL_NOT_ALLOWED',lambda:s.admin_cancel(db,b.id,m.id,u[3]))

def test_maintenance_capacity_and_overlap(db,setup,slot):
    u,r=setup
    data=MaintenanceCreate(room_id=r[0].id,start_time=slot[0],end_time=slot[1],is_full=False,seats_unavailable=3)
    s.maintenance_create(db,data,u[3])
    code('CAPACITY_EXCEEDED',lambda:create(db,u[0],r[0],slot,18))
    assert s.availability(db,r[0].id,slot[0].date())
    with pytest.raises(IntegrityError): s.maintenance_create(db,data,u[3])

def test_maintenance_validation(db,setup,slot):
    u,r=setup
    for seats in [0,20,21]:
        code('VALIDATION_ERROR',lambda:s.maintenance_create(db,MaintenanceCreate(room_id=r[0].id,start_time=slot[0],end_time=slot[1],is_full=False,seats_unavailable=seats),u[3]))

def test_full_maintenance(db,setup,slot):
    u,r=setup;s.maintenance_create(db,MaintenanceCreate(room_id=r[0].id,start_time=slot[0],end_time=slot[1],is_full=True),u[3])
    code('ROOM_IN_MAINTENANCE',lambda:create(db,u[0],r[0],slot))

def test_auth_roles_and_lock(db,setup):
    u,r=setup
    with TestClient(app) as c:
        assert c.get('/rooms').status_code==401
        headers={'Authorization':'Bearer '+token(u[0])}
        assert c.post('/admin/users',headers=headers,json={}).status_code==403
        u[0].must_change_password=True;db.commit()
        assert c.get('/rooms',headers=headers).status_code==403
        c.app.state.limiter.enabled=False
        for _ in range(5): assert c.post('/auth/login',json={'email':u[1].email,'password':'wrong'}).status_code==401
        assert c.post('/auth/login',json={'email':u[1].email,'password':'Password12345'}).status_code==401
        c.app.state.limiter.enabled=True

def test_concurrent(db,setup,slot):
    u,r=setup;ids=[x.id for x in u[:2]];rid=r[0].id
    def attempt(uid):
        with Session() as session:
            try:
                b=create(session,session.get(User,uid),session.get(__import__('app.models',fromlist=['Room']).Room,rid),slot)
                session.commit();return 'ok'
            except DomainError as e:session.rollback();return e.code
    with ThreadPoolExecutor(2) as pool: result=list(pool.map(attempt,ids))
    assert sorted(result)==['SLOT_TAKEN','ok']

def test_http_workflow(db,setup,slot,clean):
    u,r=setup
    with TestClient(app) as c:
        h={'Authorization':'Bearer '+token(u[0])}
        response=c.post('/bookings',headers=h,json={'room_id':r[1].id,'start_time':slot[0].isoformat(),'end_time':slot[1].isoformat(),'participants':4})
        assert response.status_code==201,response.text
        id=response.json()['id']
        assert c.post(f'/bookings/{id}/confirm',headers=h).json()['status']=='pending'
        assert len(clean)==1
        ph={'Authorization':'Bearer '+token(u[2])}
        assert len(c.get('/coordinator/bookings',headers=ph).json())==1
        assert c.post(f'/bookings/{id}/approve',headers=ph).json()['status']=='approved'
        assert len(clean)==2
        assert c.post(f'/bookings/{id}/cancel',headers=h).json()['status']=='cancelled_by_user'
        assert len(clean)==3

def test_password_change(db,setup):
    u,r=setup;u[0].must_change_password=True;db.commit()
    with TestClient(app) as c:
        old=token(u[0]);h={'Authorization':'Bearer '+old}
        response=c.post('/auth/change-password',headers=h,json={'old_password':'Password12345','new_password':'NewPassword12345'})
        assert response.status_code==200,response.text
        assert c.get('/rooms',headers=h).status_code==401
        assert c.get('/rooms',headers={'Authorization':'Bearer '+response.json()['access_token']}).status_code==200

def test_exclusion_database(db,setup,slot):
    u,r=setup
    create(db,u[0],r[0],slot);db.commit()
    db.add(Booking(room_id=r[0].id,user_id=u[1].id,start_time=slot[0],end_time=slot[1],participants=1,hold_expires_at=s.now()+timedelta(minutes=10)))
    with pytest.raises(IntegrityError) as exc:db.flush()
    assert exc.value.orig.diag.constraint_name=='bookings_room_no_overlap'

def test_pending_expiration(db,setup,slot):
    u,r=setup;b=create(db,u[0],r[1],slot);s.action(db,b.id,u[0],'confirm')
    b.start_time=s.now()-timedelta(minutes=10);db.flush();s.expire(db);db.refresh(b)
    assert b.status=='expired'

def test_admin_user_provisioning(db,setup):
    u,r=setup
    with TestClient(app) as c:
        h={'Authorization':'Bearer '+token(u[3])}
        response=c.post('/admin/users',headers=h,json={'external_id':'new','full_name':'Student nou','email':'nou@univ.ro','role':'student'})
        assert response.status_code==201,response.text
        password=response.json()['initial_password']
        login=c.post('/auth/login',json={'email':'nou@univ.ro','password':password})
        assert login.status_code==200
        assert login.json()['must_change_password'] is True
