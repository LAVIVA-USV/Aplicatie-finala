from alembic import op
from datetime import datetime, time
from sqlalchemy import String, Integer, Boolean, DateTime, Time, ForeignKey, Text, CheckConstraint, Table, Column
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.orm import DeclarativeBase
class Base(DeclarativeBase): pass

room_coordinators = Table('room_coordinators', Base.metadata,
    Column('room_id', ForeignKey('rooms.id'), primary_key=True),
    Column('user_id', ForeignKey('users.id'), primary_key=True))
room_equipment = Table('room_equipment', Base.metadata,
    Column('room_id', ForeignKey('rooms.id'), primary_key=True),
    Column('equipment_id', ForeignKey('equipment.id'), primary_key=True))
class User(Base):
    __tablename__ = 'users'
    id: Mapped[int] = mapped_column(primary_key=True)
    external_id: Mapped[str] = mapped_column(String(100), unique=True)
    full_name: Mapped[str] = mapped_column(String(150))
    email: Mapped[str] = mapped_column(String(254), unique=True)
    role: Mapped[str] = mapped_column(String(20))
    password_hash: Mapped[str] = mapped_column(String(255))
    must_change_password: Mapped[bool] = mapped_column(default=True)
    failed_login_attempts: Mapped[int] = mapped_column(default=0)
    last_failed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    locked_until: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    token_version: Mapped[int] = mapped_column(default=0)
    __table_args__ = (CheckConstraint("role IN ('student','profesor','admin')"),)
class Equipment(Base):
    __tablename__ = 'equipment'
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
class Room(Base):
    __tablename__ = 'rooms'
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    building: Mapped[str | None] = mapped_column(String(100))
    capacity: Mapped[int]
    floor: Mapped[int] = mapped_column(default=0)
    active: Mapped[bool] = mapped_column(default=True)
    requires_approval: Mapped[bool] = mapped_column(default=False)
    open_time: Mapped[time] = mapped_column(Time, default=time(8))
    close_time: Mapped[time] = mapped_column(Time, default=time(20))
    coordinators: Mapped[list[User]] = relationship(secondary=room_coordinators)
    equipment: Mapped[list[Equipment]] = relationship(secondary=room_equipment)
    __table_args__ = (CheckConstraint('capacity > 0'), CheckConstraint('close_time > open_time'))
class Maintenance(Base):
    __tablename__ = 'maintenance'
    id: Mapped[int] = mapped_column(primary_key=True)
    room_id: Mapped[int] = mapped_column(ForeignKey('rooms.id'))
    start_time: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    end_time: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    is_full: Mapped[bool]
    seats_unavailable: Mapped[int] = mapped_column(default=0)
    reason: Mapped[str] = mapped_column(Text, default='')
    __table_args__ = (CheckConstraint('end_time > start_time'), CheckConstraint('(is_full AND seats_unavailable = 0) OR (NOT is_full AND seats_unavailable > 0)'))
class Booking(Base):
    __tablename__ = 'bookings'
    id: Mapped[int] = mapped_column(primary_key=True)
    room_id: Mapped[int] = mapped_column(ForeignKey('rooms.id'))
    user_id: Mapped[int] = mapped_column(ForeignKey('users.id'))
    start_time: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    end_time: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    participants: Mapped[int]
    status: Mapped[str] = mapped_column(String(30), default='held')
    hold_expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    decided_by: Mapped[int | None] = mapped_column(ForeignKey('users.id'))
    decided_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    decision_note: Mapped[str | None] = mapped_column(Text)
    cancelled_by: Mapped[int | None] = mapped_column(ForeignKey('users.id'))
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    cancel_maintenance_id: Mapped[int | None] = mapped_column(ForeignKey('maintenance.id'))
    __table_args__ = (CheckConstraint('end_time > start_time'), CheckConstraint('participants > 0'), CheckConstraint("status IN ('held','pending','approved','expired','rejected','cancelled_by_user','cancelled_by_admin')"))
class AuditLog(Base):
    __tablename__ = 'audit_log'
    id: Mapped[int] = mapped_column(primary_key=True)
    actor_id: Mapped[int] = mapped_column(ForeignKey('users.id'))
    action: Mapped[str] = mapped_column(String(100))
    entity_id: Mapped[int]
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))

revision='0001'
down_revision=None
branch_labels=None
depends_on=None
def upgrade():
    op.execute('CREATE EXTENSION IF NOT EXISTS btree_gist')
    Base.metadata.create_all(op.get_bind())
    for name,table,key,predicate in [
        ('bookings_room_no_overlap','bookings','room_id',"status IN ('held','pending','approved')"),
        ('bookings_user_no_overlap','bookings','user_id',"status IN ('held','pending','approved')"),
        ('maintenance_no_overlap','maintenance','room_id','true')]:
        op.execute(f"ALTER TABLE {table} ADD CONSTRAINT {name} EXCLUDE USING gist ({key} WITH =, tstzrange(start_time,end_time,'[)') WITH &&) WHERE ({predicate})")
def downgrade(): Base.metadata.drop_all(op.get_bind())
