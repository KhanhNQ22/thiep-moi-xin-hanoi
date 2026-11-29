"""Optional Firebase ID-token verification (enabled when FIREBASE_CREDENTIALS is set)."""
from app.core.config import get_settings

_app = None


def verify_firebase_token(id_token: str) -> dict:
    global _app
    s = get_settings()
    if not s.firebase_credentials:
        raise RuntimeError("Firebase auth is not configured")
    import firebase_admin
    from firebase_admin import auth, credentials

    if _app is None:
        _app = firebase_admin.initialize_app(credentials.Certificate(s.firebase_credentials))
    return auth.verify_id_token(id_token, app=_app)
