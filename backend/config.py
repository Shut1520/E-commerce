import os
import secrets

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
KEYS_FILE = os.path.join(BASE_DIR, '.keys')

def _load_keys():
    if os.path.exists(KEYS_FILE):
        with open(KEYS_FILE, 'r') as f:
            lines = f.read().strip().split('\n')
            return lines[0], lines[1]
    secret_key = secrets.token_hex(32)
    jwt_key = secrets.token_hex(32)
    with open(KEYS_FILE, 'w') as f:
        f.write(f'{secret_key}\n{jwt_key}\n')
    return secret_key, jwt_key

_secret_key, _jwt_key = _load_keys()

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or _secret_key
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL', f'sqlite:///{os.path.join(BASE_DIR, "styleshop.db")}')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or _jwt_key
    JWT_ACCESS_TOKEN_EXPIRES = 86400  # 24h
    JWT_TOKEN_LOCATION = ['headers', 'cookies']
    JWT_COOKIE_SECURE = False  # True in production with HTTPS
    JWT_COOKIE_SAMESITE = 'Lax'
    JWT_COOKIE_CSRF_PROTECT = False
    JWT_ACCESS_COOKIE_NAME = 'access_token_cookie'
    UPLOAD_FOLDER = os.path.join(os.path.dirname(BASE_DIR), 'img', 'uploads')
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024  # 5MB max upload
    RATELIMIT_DEFAULT = "200/hour"
    RATELIMIT_STORAGE_URI = "memory://"
    CORS_ORIGINS = os.environ.get('CORS_ORIGINS', 'http://localhost:5000').split(',')
