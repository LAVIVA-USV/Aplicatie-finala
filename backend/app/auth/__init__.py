from datetime import datetime, timezone, timedelta
from typing import Protocol
import secrets
import jwt
from app.passwords import PasswordHasher, validate_password_policy
from argon2.exceptions import VerificationError
from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy import select
from app.config import settings
from app.database import get_db
from app.models import User
from app.errors import DomainError
hasher = PasswordHasher()
DUMMY = hasher.hash(secrets.token_urlsafe(32))
bearer = HTTPBearer(auto_error=False)
class IdentityProvider(Protocol):
    def authenticate(self, db, email: str, password: str): ...
class LocalIdentityProvider:
    def authenticate(self, db, email, password):
        now = datetime.now(timezone.utc)
        user = db.scalar(select(User).where(User.email == email.strip().lower()).with_for_update())
        try: valid = hasher.verify(user.password_hash if user else DUMMY, password)
        except VerificationError: valid = False
        if user and user.locked_until and user.locked_until > now:
            raise DomainError('INVALID_CREDENTIALS')
        if not user or not valid:
            if user:
                if not user.last_failed_at or now-user.last_failed_at > timedelta(minutes=15):
                    user.failed_login_attempts = 0
                    user.last_failed_at = now
                user.failed_login_attempts += 1
                if user.failed_login_attempts >= 5: user.locked_until = now+timedelta(minutes=15)
                db.commit()  # persist failures even though authentication returns an error
            raise DomainError('INVALID_CREDENTIALS')
        if user.password_hash.startswith('$argon2'):
            try:
                validate_password_policy(password)
            except ValueError:
                pass
            else:
                user.password_hash = hasher.hash(password)
        user.failed_login_attempts = 0
        user.locked_until = None
        return user
provider: IdentityProvider = LocalIdentityProvider()
def token(user):
    return jwt.encode({'sub':str(user.id),'ver':user.token_version,'exp':datetime.now(timezone.utc)+timedelta(minutes=30)}, settings().jwt_secret, algorithm='HS256')
def identity(credentials: HTTPAuthorizationCredentials = Depends(bearer), db=Depends(get_db, scope="function")):
    try:
        payload = jwt.decode(credentials.credentials, settings().jwt_secret, algorithms=['HS256'])
        user = db.get(User, int(payload['sub']))
        if not user or user.token_version != payload['ver']: raise ValueError()
        return user
    except (jwt.PyJWTError, ValueError, KeyError, AttributeError): raise DomainError('INVALID_CREDENTIALS')
def current_user(user=Depends(identity)):
    if user.must_change_password: raise DomainError('FORBIDDEN', {'must_change_password':True})
    return user
def admin(user=Depends(current_user)):
    if user.role != 'admin': raise DomainError('FORBIDDEN')
    return user
