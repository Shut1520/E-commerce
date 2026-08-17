from flask import Blueprint, request, jsonify, make_response
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import User, db
from extensions import limiter
import re

auth_bp = Blueprint('auth', __name__)

EMAIL_RE = re.compile(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')


def validate_email(email):
    return bool(EMAIL_RE.match(email))


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Données requises'}), 400

    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    nom = data.get('nom', '').strip()
    prenom = data.get('prenom', '').strip()

    if not email or not password:
        return jsonify({'error': 'Email et mot de passe requis'}), 400

    if not validate_email(email):
        return jsonify({'error': 'Format d\'email invalide'}), 400

    if len(password) < 6:
        return jsonify({'error': 'Le mot de passe doit contenir au moins 6 caractères'}), 400

    if not nom or not prenom:
        return jsonify({'error': 'Nom et prénom requis'}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Cet email est déjà utilisé'}), 409

    user = User(
        email=email,
        nom=nom,
        prenom=prenom,
        role='client'
    )
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    token = create_access_token(identity=str(user.id))
    resp = make_response(jsonify({'token': token, 'user': user.to_dict()}), 201)
    resp.set_cookie(
        'access_token_cookie',
        token,
        httponly=True,
        samesite='Lax',
        secure=False,  # True in production with HTTPS
        max_age=86400  # 24 hours
    )
    return resp


@auth_bp.route('/login', methods=['POST'])
@limiter.limit("10/minute")
def login():
    data = request.get_json()
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Email et mot de passe requis'}), 400

    email = data['email'].strip().lower()
    user = User.query.filter_by(email=email).first()

    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Email ou mot de passe incorrect'}), 401

    token = create_access_token(identity=str(user.id))
    resp = make_response(jsonify({'token': token, 'user': user.to_dict()}))
    resp.set_cookie(
        'access_token_cookie',
        token,
        httponly=True,
        samesite='Lax',
        secure=False,  # True in production with HTTPS
        max_age=86400  # 24 hours
    )
    return resp


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'Utilisateur introuvable'}), 404
    return jsonify(user.to_dict())


@auth_bp.route('/logout', methods=['POST'])
def logout():
    resp = make_response(jsonify({'message': 'Déconnexion réussie'}))
    resp.delete_cookie('access_token_cookie', httponly=True, samesite='Lax')
    return resp


@auth_bp.route('/users', methods=['GET'])
@jwt_required()
def list_users():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user or user.role != 'admin':
        return jsonify({'error': 'Accès réservé aux administrateurs'}), 403

    users = User.query.order_by(User.date_inscription.desc()).all()
    return jsonify([{
        'id': u.id,
        'email': u.email,
        'nom': u.nom,
        'prenom': u.prenom,
        'role': u.role,
        'date_inscription': u.date_inscription.isoformat()
    } for u in users])
