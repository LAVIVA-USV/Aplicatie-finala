from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo
from sqlalchemy import select, update, func
from app.models import User, Room, Booking, Maintenance, AuditLog, Equipment
from app.config import settings
from app.errors import DomainError
from app.auth import hasher
import secrets
ACTIVE = ('held','pending','approved')
def now(): return datetime.now(timezone.utc)
def overlap(model, start, end): return (model.start_time < end, model.end_time > start)
def get(db, model, id):
    obj = db.get(model,id)
    if not obj: raise DomainError('NOT_FOUND')
    return obj
def lock_room(db,id):
    obj = db.scalar(select(Room).where(Room.id==id).with_for_update())
    if not obj: raise DomainError('NOT_FOUND')
    return obj
def expire(db):
    t = now()
    db.execute(update(Booking).where(((Booking.status=='held') & (Booking.hold_expires_at<=t)) | ((Booking.status=='pending') & (Booking.start_time<=t))).values(status='expired'))
def audit(db,user,action,id): db.add(AuditLog(actor_id=user.id,action=action,entity_id=id,created_at=now()))
def user_create(db,data,actor=None):
    if data.email.lower().split('@')[-1] not in settings().allowed_email_domains.lower().split(','): raise DomainError('VALIDATION_ERROR',{'field':'email'})
    password = secrets.token_urlsafe(18)
    obj = User(**data.model_dump(exclude={'email'}),email=data.email.lower(),password_hash=hasher.hash(password))
    db.add(obj); db.flush()
    if actor: audit(db,actor,'user.create',obj.id)
    return obj,password
def room_save(db,data,actor,id=None):
    obj = lock_room(db,id) if id else Room()
    values = data.model_dump(exclude_unset=bool(id))
    coordinators = values.pop('coordinator_ids',None)
    equipment = values.pop('equipment',None)
    for key,value in values.items():
        if value is None and key != 'building': raise DomainError('VALIDATION_ERROR')
        setattr(obj,key,value)
    obj.requires_approval = obj.floor==1
    if obj.close_time <= obj.open_time: raise DomainError('VALIDATION_ERROR')
    if coordinators is not None:
        users = [get(db,User,i) for i in set(coordinators)]
        if any(u.role!='profesor' for u in users): raise DomainError('VALIDATION_ERROR')
        obj.coordinators = users
    if equipment is not None:
        obj.equipment = []
        for name in set(equipment):
            if not name.strip() or len(name)>100: raise DomainError('VALIDATION_ERROR')
            e = db.scalar(select(Equipment).where(Equipment.name==name))
            if e is None: e=Equipment(name=name); db.add(e); db.flush()
            obj.equipment.append(e)
    db.add(obj); db.flush(); audit(db,actor,'room.update' if id else 'room.create',obj.id)
    return room_out(obj)
def room_out(r): return {'id':r.id,'name':r.name,'building':r.building,'capacity':r.capacity,'floor':r.floor,'active':r.active,'requires_approval':r.requires_approval,'open_time':r.open_time,'close_time':r.close_time,'coordinator_ids':[u.id for u in r.coordinators],'equipment':[e.name for e in r.equipment]}
def validate_time(r,start,end):
    t=now()
    if not timedelta(minutes=30)<=end-start<=timedelta(hours=4): raise DomainError('DURATION_INVALID')
    if start<t: raise DomainError('IN_THE_PAST')
    if start>t+timedelta(days=14): raise DomainError('TOO_FAR_AHEAD')
    a,b=start.astimezone(ZoneInfo(settings().app_timezone)),end.astimezone(ZoneInfo(settings().app_timezone))
    if a.weekday()>4 or a.date()!=b.date() or a.time()<r.open_time or b.time()>r.close_time: raise DomainError('OUTSIDE_HOURS')
def capacity(db,r,start,end):
    ms=db.scalars(select(Maintenance).where(Maintenance.room_id==r.id,*overlap(Maintenance,start,end))).all()
    if any(m.is_full for m in ms): raise DomainError('ROOM_IN_MAINTENANCE')
    return r.capacity-max((m.seats_unavailable for m in ms),default=0)
def create_booking(db,data,user):
    # Lock user first: serialize the per-user limit even across different rooms.
    db.scalar(select(User).where(User.id==user.id).with_for_update())
    r=lock_room(db,data.room_id); expire(db)
    if not r.active: raise DomainError('INVALID_STATE')
    validate_time(r,data.start_time,data.end_time)
    if data.participants>capacity(db,r,data.start_time,data.end_time): raise DomainError('CAPACITY_EXCEEDED')
    active=select(Booking).where(Booking.user_id==user.id,Booking.status.in_(ACTIVE),Booking.end_time>now())
    if len(db.scalars(active).all())>=3: raise DomainError('BOOKING_LIMIT_REACHED')
    if db.scalar(select(Booking.id).where(Booking.user_id==user.id,Booking.status.in_(ACTIVE),*overlap(Booking,data.start_time,data.end_time))): raise DomainError('USER_OVERLAP')
    if db.scalar(select(Booking.id).where(Booking.room_id==r.id,Booking.status.in_(ACTIVE),*overlap(Booking,data.start_time,data.end_time))): raise DomainError('SLOT_TAKEN')
    b=Booking(**data.model_dump(),user_id=user.id,hold_expires_at=now()+timedelta(minutes=settings().hold_minutes))
    db.add(b); db.flush(); return b
def action(db,id,user,verb,reason=None):
    b=get(db,Booking,id); r=lock_room(db,b.room_id)
    db.refresh(b)
    if verb in ('confirm','cancel') and b.user_id!=user.id: raise DomainError('FORBIDDEN')
    if verb in ('approve','reject') and user.id not in [u.id for u in r.coordinators]: raise DomainError('FORBIDDEN')
    expire(db); db.refresh(b)
    if verb=='confirm':
        if b.status=='expired': db.commit(); raise DomainError('HOLD_EXPIRED')
        if b.status!='held': raise DomainError('INVALID_STATE')
        if not r.active: raise DomainError('INVALID_STATE')
        if b.participants>capacity(db,r,b.start_time,b.end_time): raise DomainError('CAPACITY_EXCEEDED')
        b.status='pending' if r.requires_approval and user.id not in [u.id for u in r.coordinators] else 'approved'
    elif verb=='cancel':
        if b.status not in ACTIVE: raise DomainError('INVALID_STATE')
        if b.status!='held' and b.start_time-now()<timedelta(hours=settings().cancel_deadline_hours): raise DomainError('CANCEL_TOO_LATE')
        b.status='cancelled_by_user'; b.cancelled_by=user.id; b.cancelled_at=now()
    else:
        if b.status!='pending': raise DomainError('INVALID_STATE')
        b.status='approved' if verb=='approve' else 'rejected'
        b.decided_by=user.id; b.decided_at=now(); b.decision_note=reason
    db.flush()
    recipients=[u.email for u in r.coordinators] if b.status=='pending' else [get(db,User,b.user_id).email]
    db.info.setdefault('notifications',[]).append((recipients,'Actualizare rezervare',f'Rezervarea {b.id}: {b.status}.'))
    return b
def maintenance_create(db,data,user):
    r=lock_room(db,data.room_id)
    if data.end_time<=data.start_time: raise DomainError('VALIDATION_ERROR')
    if (data.is_full and data.seats_unavailable!=0) or (not data.is_full and not 1<=data.seats_unavailable<r.capacity): raise DomainError('VALIDATION_ERROR')
    m=Maintenance(**data.model_dump()); db.add(m); db.flush(); audit(db,user,'maintenance.create',m.id); return m
def cancellable(b,m):
    return b.status in ('pending','approved') and b.end_time>now() and b.room_id==m.room_id and b.start_time<m.end_time and b.end_time>m.start_time and (m.is_full or m.seats_unavailable<=settings().max_seats_lost_for_cancel)
def affected(db,id):
    m=get(db,Maintenance,id); expire(db)
    r=get(db,Room,m.room_id)
    from app.schemas import BookingOut
    return [{**BookingOut.model_validate(b).model_dump(),'cancellable':cancellable(b,m),'exceeds_capacity':b.participants>(0 if m.is_full else r.capacity-m.seats_unavailable)} for b in db.scalars(select(Booking).where(Booking.room_id==m.room_id,Booking.status.in_(ACTIVE),*overlap(Booking,m.start_time,m.end_time))).all()]
def admin_cancel(db,id,maintenance_id,user):
    b=get(db,Booking,id); lock_room(db,b.room_id); db.refresh(b)
    m=get(db,Maintenance,maintenance_id)
    if not cancellable(b,m): raise DomainError('ADMIN_CANCEL_NOT_ALLOWED')
    b.status='cancelled_by_admin'; b.cancelled_by=user.id; b.cancelled_at=now(); b.cancel_maintenance_id=m.id
    audit(db,user,'booking.cancel',b.id); db.flush(); return b
def availability(db,id,date):
    from datetime import datetime
    r=lock_room(db,id); expire(db)
    if not r.active or date.weekday()>4: return []
    tz=ZoneInfo(settings().app_timezone)
    a=datetime.combine(date,r.open_time,tz).astimezone(timezone.utc)
    z=datetime.combine(date,r.close_time,tz).astimezone(timezone.utc)
    bookings=db.scalars(select(Booking).where(Booking.room_id==id,Booking.status.in_(ACTIVE),*overlap(Booking,a,z))).all()
    ms=db.scalars(select(Maintenance).where(Maintenance.room_id==id,*overlap(Maintenance,a,z))).all()
    points=sorted({a,z,*[max(a,b.start_time) for b in [*bookings,*ms]],*[min(z,b.end_time) for b in [*bookings,*ms]]})
    result=[]
    for start,end in zip(points,points[1:]):
        if end<=now() or start>=now()+timedelta(days=14): continue
        start=max(start,now())
        if any(b.start_time<end and b.end_time>start for b in bookings): continue
        relevant=[m for m in ms if m.start_time<end and m.end_time>start]
        if any(m.is_full for m in relevant): continue
        cap=r.capacity-max((m.seats_unavailable for m in relevant),default=0)
        if result and result[-1]['end_time']==start and result[-1]['effective_capacity']==cap: result[-1]['end_time']=end
        else: result.append({'start_time':start,'end_time':end,'effective_capacity':cap})
    return result

