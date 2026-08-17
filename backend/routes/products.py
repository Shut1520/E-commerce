from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Product, User, db

products_bp = Blueprint('products', __name__)


def is_admin():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    return user and user.role == 'admin'


@products_bp.route('', methods=['GET'])
def list_products():
    query = Product.query

    categorie = request.args.get('categorie')
    if categorie:
        query = query.filter_by(categorie=categorie)

    prix_max = request.args.get('prix_max')
    if prix_max:
        query = query.filter(Product.prix <= float(prix_max))

    search = request.args.get('search', '').strip()
    if search:
        query = query.filter(Product.nom.ilike(f'%{search}%'))

    sort = request.args.get('sort', 'id')
    if sort == 'prix_croissant':
        query = query.order_by(Product.prix.asc())
    elif sort == 'prix_decroissant':
        query = query.order_by(Product.prix.desc())
    elif sort == 'nouveautes':
        query = query.order_by(Product.date_creation.desc())
    else:
        query = query.order_by(Product.id.desc())

    produits = query.all()
    return jsonify([p.to_dict() for p in produits])


@products_bp.route('/<int:product_id>', methods=['GET'])
def get_product(product_id):
    produit = Product.query.get(product_id)
    if not produit:
        return jsonify({'error': 'Produit introuvable'}), 404
    return jsonify(produit.to_dict())


@products_bp.route('', methods=['POST'])
@jwt_required()
def create_product():
    if not is_admin():
        return jsonify({'error': 'Accès réservé aux administrateurs'}), 403

    data = request.get_json()
    if not data or not data.get('nom') or not data.get('prix'):
        return jsonify({'error': 'Nom et prix requis'}), 400

    produit = Product(
        nom=data['nom'],
        description=data.get('description', ''),
        prix=float(data['prix']),
        stock=int(data.get('stock', 0)),
        categorie=data.get('categorie', 'vetements'),
        image_url=data.get('image_url', '')
    )
    db.session.add(produit)
    db.session.commit()
    return jsonify(produit.to_dict()), 201


@products_bp.route('/<int:product_id>', methods=['PUT'])
@jwt_required()
def update_product(product_id):
    if not is_admin():
        return jsonify({'error': 'Accès réservé aux administrateurs'}), 403

    produit = Product.query.get(product_id)
    if not produit:
        return jsonify({'error': 'Produit introuvable'}), 404

    data = request.get_json()
    if data.get('nom') is not None:
        produit.nom = data['nom']
    if data.get('description') is not None:
        produit.description = data['description']
    if data.get('prix') is not None:
        produit.prix = float(data['prix'])
    if data.get('stock') is not None:
        produit.stock = int(data['stock'])
    if data.get('categorie') is not None:
        produit.categorie = data['categorie']
    if data.get('image_url') is not None:
        produit.image_url = data['image_url']

    db.session.commit()
    return jsonify(produit.to_dict())


@products_bp.route('/<int:product_id>', methods=['DELETE'])
@jwt_required()
def delete_product(product_id):
    if not is_admin():
        return jsonify({'error': 'Accès réservé aux administrateurs'}), 403

    produit = Product.query.get(product_id)
    if not produit:
        return jsonify({'error': 'Produit introuvable'}), 404

    db.session.delete(produit)
    db.session.commit()
    return jsonify({'message': 'Produit supprimé'})
