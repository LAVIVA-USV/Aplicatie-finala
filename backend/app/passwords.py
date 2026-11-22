"""bcrypt password storage with verification of existing Argon2 accounts."""
import secrets

import bcrypt
from argon2 import PasswordHasher as Argon2Hasher
from argon2.exceptions import VerificationError, InvalidHashError

MAX_PASSWORD_BYTES = 72
MIN_PASSWORD_CHARS = 10
_legacy_hasher = Argon2Hasher()
_DUMMY_HASH = bcrypt.hashpw(secrets.token_bytes(32), bcrypt.gensalt(rounds=12)).decode('ascii')


def validate_password_policy(password: str) -> None:
    if len(password) < MIN_PASSWORD_CHARS:
        raise ValueError('Parola trebuie să aibă cel puțin 10 caractere.')
    if len(password.encode('utf-8')) > MAX_PASSWORD_BYTES:
        raise ValueError('Parola este prea lungă (maximum 72 de octeți).')


def hash_password(password: str) -> str:
    validate_password_policy(password)
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt(rounds=12)).decode('ascii')


def verify_password(password: str, password_hash: str | None) -> bool:
    if password_hash and password_hash.startswith('$argon2'):
        try:
            return _legacy_hasher.verify(password_hash, password)
        except (VerificationError, InvalidHashError, ValueError):
            return False
    data = password.encode('utf-8')
    if len(data) > MAX_PASSWORD_BYTES:
        return False
    try:
        matches = bcrypt.checkpw(data, (password_hash or _DUMMY_HASH).encode('ascii'))
    except (ValueError, UnicodeError, TypeError):
        return False
    return matches and password_hash is not None


class PasswordHasher:
    """Keep the hash/verify contract used by account creation and existing callers."""

    def hash(self, password: str) -> str:
        return hash_password(password)

    def verify(self, password_hash: str, password: str) -> bool:
        if not verify_password(password, password_hash):
            raise VerificationError('Parola este incorectă.')
        return True
