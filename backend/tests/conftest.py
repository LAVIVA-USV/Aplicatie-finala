import os
os.environ.setdefault('JWT_SECRET','test-only-secret-with-at-least-32-characters')
os.environ.setdefault('SCHEDULER_ENABLED','false')
if 'TEST_DATABASE_URL' not in os.environ:
    raise RuntimeError('Set TEST_DATABASE_URL to an isolated PostgreSQL database; tables are truncated.')
os.environ['DATABASE_URL']=os.environ['TEST_DATABASE_URL']
import pytest
from sqlalchemy import text
from app.database import Session
from app.models import User,Room
from app.auth import hasher
from app import notifications
@pytest.fixture(autouse=True)
def clean(monkeypatch):
    from app.database import engine
    with engine.begin() as conn:
        conn.execute(text('TRUNCATE audit_log, bookings, maintenance, room_equipment, room_coordinators, equipment, rooms, users RESTART IDENTITY CASCADE'))
    sent=[]
    monkeypatch.setattr(notifications.notifier,'send',lambda *args:sent.append(args))
    yield sent
@pytest.fixture
def db():
    with Session() as db:
        yield db
        db.rollback()
@pytest.fixture
def setup(db):
    users=[User(external_id=str(i),full_name=f'User {i}',email=f'u{i}@univ.ro',role=role,password_hash=hasher.hash('Password12345'),must_change_password=False) for i,role in enumerate(['student','student','profesor','admin'])]
    db.add_all(users);db.flush()
    rooms=[Room(name='Lab 0',capacity=20),Room(name='Lab 1',capacity=20,floor=1,requires_approval=True,coordinators=[users[2]])]
    db.add_all(rooms);db.commit()
    return users,rooms
@pytest.fixture
def slot():
    from datetime import datetime,timedelta,time,timezone
    from zoneinfo import ZoneInfo
    tz=ZoneInfo('Europe/Bucharest')
    day=datetime.now(tz).date()+timedelta(days=3)
    while day.weekday()>4: day+=timedelta(days=1)
    a=datetime.combine(day,time(10),tz).astimezone(timezone.utc)
    return a,a+timedelta(hours=1)
