"""Password hashing helpers.

Authentication endpoints are not wired yet; these functions exist so the seed
script (and future auth routes) hash passwords instead of storing them raw.
"""

from pwdlib import PasswordHash

_hasher = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    return _hasher.verify(password, password_hash)
