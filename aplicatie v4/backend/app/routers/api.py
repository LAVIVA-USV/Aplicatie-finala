from datetime import date
from fastapi import APIRouter, Depends, Request
from sqlalchemy import select
from app.database import get_db
from app.auth import current_user, identity, admin, provider, token, hasher
from app.errors import DomainError
from app.models import Booking, Room
from app.schemas import Login, PasswordChange, UserCreate, RoomCreate, RoomPatch, BookingCreate, BookingOut, MaintenanceCreate, Decision, AdminCancel
from app.services import core as s
from app.limits import limiter
router=APIRouter()
@router.post('/auth/login')
@limiter.limit('10/minute')
def login(request: Request, data: Login, db=Depends(get_db, scope="function")):
    u=provider.authenticate(db,data.email,data.password)
    return {'access_token':token(u),'token_type':'bearer','must_change_password':u.must_change_password}
@router.post('/auth/change-password')
def change_password(data: PasswordChange,u=Depends(identity),db=Depends(get_db, scope="function")):
    from argon2.exceptions import VerificationError
    try: hasher.verify(u.password_hash,data.old_password)
    except VerificationError: raise DomainError('INVALID_CREDENTIALS')
    if data.old_password==data.new_password: raise DomainError('VALIDATION_ERROR')
    u.password_hash=hasher.hash(data.new_password); u.must_change_password=False; u.token_version+=1
    return {'access_token':token(u),'token_type':'bearer'}
@router.get('/rooms')
def rooms(capacity: int=1,floor: int | None=None,equipment: str | None=None,u=Depends(current_user),db=Depends(get_db, scope="function")):
    q=select(Room).where(Room.capacity>=capacity)
    if floor is not None: q=q.where(Room.floor==floor)
    if equipment: q=q.where(Room.equipment.any(name=equipment))
    return [s.room_out(r) for r in db.scalars(q).all()]
@router.get('/rooms/{id}/availability')
def availability(id:int,date:date,u=Depends(current_user),db=Depends(get_db, scope="function")): return s.availability(db,id,date)
@router.post('/bookings',response_model=BookingOut,status_code=201)
@limiter.limit('20/minute')
def create_booking(request:Request,data:BookingCreate,u=Depends(current_user),db=Depends(get_db, scope="function")): return s.create_booking(db,data,u)
@router.get('/bookings/me',response_model=list[BookingOut])
def mine(u=Depends(current_user),db=Depends(get_db, scope="function")):
    s.expire(db)
    return db.scalars(select(Booking).where(Booking.user_id==u.id).order_by(Booking.start_time.desc())).all()
@router.get('/coordinator/bookings',response_model=list[BookingOut])
def coordinator(status:str='pending',u=Depends(current_user),db=Depends(get_db, scope="function")):
    room_ids=db.scalars(select(Room.id).where(Room.coordinators.any(id=u.id))).all()
    if not room_ids: raise DomainError('FORBIDDEN')
    s.expire(db)
    return db.scalars(select(Booking).where(Booking.room_id.in_(room_ids),Booking.status==status)).all()
@router.post('/bookings/{id}/confirm',response_model=BookingOut)
def confirm(id:int,u=Depends(current_user),db=Depends(get_db, scope="function")): return s.action(db,id,u,'confirm')
@router.post('/bookings/{id}/cancel',response_model=BookingOut)
def cancel(id:int,u=Depends(current_user),db=Depends(get_db, scope="function")): return s.action(db,id,u,'cancel')
@router.post('/bookings/{id}/approve',response_model=BookingOut)
def approve(id:int,u=Depends(current_user),db=Depends(get_db, scope="function")): return s.action(db,id,u,'approve')
@router.post('/bookings/{id}/reject',response_model=BookingOut)
def reject(id:int,data:Decision,u=Depends(current_user),db=Depends(get_db, scope="function")): return s.action(db,id,u,'reject',data.reason)
@router.post('/admin/users',status_code=201)
def create_user(data:UserCreate,u=Depends(admin),db=Depends(get_db, scope="function")):
    obj,password=s.user_create(db,data,u)
    return {'id':obj.id,'email':obj.email,'must_change_password':True,'initial_password':password}
@router.post('/admin/rooms',status_code=201)
def create_room(data:RoomCreate,u=Depends(admin),db=Depends(get_db, scope="function")): return s.room_save(db,data,u)
@router.patch('/admin/rooms/{id}')
def patch_room(id:int,data:RoomPatch,u=Depends(admin),db=Depends(get_db, scope="function")): return s.room_save(db,data,u,id)
@router.post('/admin/maintenance',status_code=201)
def maintenance(data:MaintenanceCreate,u=Depends(admin),db=Depends(get_db, scope="function")):
    m=s.maintenance_create(db,data,u)
    return {'id':m.id,**data.model_dump()}
@router.get('/admin/maintenance/{id}/affected-bookings')
def affected(id:int,u=Depends(admin),db=Depends(get_db, scope="function")): return s.affected(db,id)
@router.post('/admin/bookings/{id}/cancel',response_model=BookingOut)
def admin_cancel(id:int,data:AdminCancel,u=Depends(admin),db=Depends(get_db, scope="function")): return s.admin_cancel(db,id,data.maintenance_id,u)
