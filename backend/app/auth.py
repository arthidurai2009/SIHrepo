import os
import time
import jwt
from typing import Optional, Dict, Any

JWT_SECRET = os.getenv("JWT_SECRET", "terrainguard-emergency-secret-key-2026")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_SECONDS = 60 * 60 * 24 # 24 hours

DEFAULT_MANAGER_EMAIL = "manager@terrainguard.org"
DEFAULT_MANAGER_PASSWORD = "admin123"

def create_access_token(user_id: int, email: str, is_manager: bool = True) -> str:
    payload = {
        "sub": str(user_id),
        "email": email,
        "is_manager": is_manager,
        "exp": int(time.time()) + JWT_EXPIRATION_SECONDS
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_access_token(token: str) -> Optional[Dict[str, Any]]:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except Exception:
        return None
