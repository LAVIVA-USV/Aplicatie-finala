from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', extra='ignore')
    database_url: str
    jwt_secret: str
    allowed_email_domains: str = 'univ.ro,student.univ.ro'
    app_timezone: str = 'Europe/Bucharest'
    cors_origins: str = 'http://localhost:3000'
    hold_minutes: int = 10
    cancel_deadline_hours: int = 2
    max_seats_lost_for_cancel: int = 3
    smtp_host: str = 'localhost'
    smtp_port: int = 1025
    smtp_from: str = 'laboratoare@univ.ro'
    scheduler_enabled: bool = True

@lru_cache
def settings():
    s = Settings()
    if len(s.jwt_secret) < 32:
        raise ValueError('JWT_SECRET trebuie să aibă minimum 32 de caractere')
    return s
