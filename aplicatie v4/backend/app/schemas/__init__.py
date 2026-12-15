from datetime import time
from typing import Literal
from pydantic import BaseModel, AwareDatetime, Field, EmailStr, ConfigDict, model_validator, field_validator
class Login(BaseModel):
    email: EmailStr
    password: str = Field(max_length=128)
    role: str | None = Field(default=None, max_length=32)
class PasswordChange(BaseModel):
    old_password: str = Field(max_length=128)
    new_password: str = Field(min_length=10,max_length=128)
    @field_validator('new_password')
    @classmethod
    def validate_new_password(cls, value: str) -> str:
        from app.passwords import validate_password_policy
        validate_password_policy(value)
        return value

class UserCreate(BaseModel):
    external_id: str = Field(min_length=1,max_length=100)
    full_name: str = Field(min_length=1,max_length=150)
    email: EmailStr
    role: Literal['student','profesor','admin']
class Interval(BaseModel):
    start_time: AwareDatetime
    end_time: AwareDatetime
class BookingCreate(Interval):
    room_id: int
    participants: int = Field(ge=1)
class MaintenanceCreate(Interval):
    room_id: int
    is_full: bool
    seats_unavailable: int = Field(default=0,ge=0)
    reason: str = Field(default='',max_length=5000)
class Decision(BaseModel):
    reason: str = Field(min_length=1,max_length=5000)
class AdminCancel(BaseModel):
    maintenance_id: int
class RoomCreate(BaseModel):
    name: str = Field(min_length=1,max_length=100)
    building: str | None = None
    capacity: int = Field(gt=0)
    floor: int = 0
    active: bool = True
    open_time: time = time(8)
    close_time: time = time(20)
    coordinator_ids: list[int] = []
    equipment: list[str] = []
class RoomPatch(BaseModel):
    building: str | None = None
    capacity: int | None = Field(default=None,gt=0)
    floor: int | None = None
    active: bool | None = None
    open_time: time | None = None
    close_time: time | None = None
    coordinator_ids: list[int] | None = None
    equipment: list[str] | None = None
class BookingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    room_id: int
    user_id: int
    start_time: AwareDatetime
    end_time: AwareDatetime
    participants: int
    status: str
    hold_expires_at: AwareDatetime
    decision_note: str | None
    cancelled_at: AwareDatetime | None
    cancel_maintenance_id: int | None
