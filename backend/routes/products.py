from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Product, User, db
import json

products_bp = Blueprint('products', __name__)

VALID_CATEGORIES = ['vetements', 'chaussures', 'accessoires']


def is_admin():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    return user and user.role == 'admin'


@products_bp.route('', methods=['GET'])
def list_products():
    query = Product.query

    categories = request.args.get('categories', '').strip()
    categorie = request.args.get('categorie', '').strip()
    if categories:
        cat_list = [c.strip() for c in categories.split(',') if c.strip() in VALID_CATEGORIES]
        if cat_list:
            query = query.filter(Product.categorie.in_(cat_list))
    elif categorie and categorie in VALID_CATEGORIES:
        query = query.filter_by(categorie=categorie)

    taille = request.args.get('taille', '').strip()
    if taille:
        query = query.filter(Product.tailles.ilike(f'%"{taille}"%'))

    prix_min = request.args.get('prix_min')
    if prix_min:
        try:
            query = query.filter(Product.prix >= float(prix_min))
        except (ValueError, TypeError):
            pass

    prix_max = request.args.get('prix_max')
    if prix_max:
        try:
            query = query.filter(Product.prix <= float(prix_max))
        except (ValueError, TypeError):
            pass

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

    try:
        prix = float(data['prix'])
        if prix <= 0:
            return jsonify({'error': 'Le prix doit être supérieur à 0'}), 400
        stock = int(data.get('stock', 0))
        if stock < 0:
            return jsonify({'error': 'Le stock ne peut pas être négatif'}), 400
    except (ValueError, TypeError):
        return jsonify({'error': 'Prix et stock doivent être des nombres'}), 400

    categorie = data.get('categorie', 'vetements')
    if categorie not in VALID_CATEGORIES:
        return jsonify({'error': f'Catégorie invalide. Valeurs: {", ".join(VALID_CATEGORIES)}'}), 400

    nom = data['nom'].strip()[:200]
    description = data.get('description', '').strip()[:2000]
    image_url = data.get('image_url', '').strip()[:200]
    tailles = data.get('tailles', [])
    if isinstance(tailles, list):
        tailles = json.dumps(tailles[:10])
    else:
        tailles = json.dumps([])

    produit = Product(
        nom=nom,
        description=description,
        prix=prix,
        stock=stock,
        categorie=categorie,
        image_url=image_url,
        tailles=tailles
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
        produit.nom = str(data['nom']).strip()[:200]
    if data.get('description') is not None:
        produit.description = str(data['description']).strip()[:2000]
    if data.get('prix') is not None:
        prix = float(data['prix'])
        if prix <= 0:
            return jsonify({'error': 'Le prix doit être supérieur à 0'}), 400
        produit.prix = prix
    if data.get('stock') is not None:
        stock = int(data['stock'])
        if stock < 0:
            return jsonify({'error': 'Le stock ne peut pas être négatif'}), 400
        produit.stock = stock
    if data.get('categorie') is not None:
        if data['categorie'] not in VALID_CATEGORIES:
            return jsonify({'error': f'Catégorie invalide. Valeurs: {", ".join(VALID_CATEGORIES)}'}), 400
        produit.categorie = data['categorie']
    if data.get('image_url') is not None:
        produit.image_url = str(data['image_url']).strip()[:200]
    if data.get('tailles') is not None:
        tailles = data['tailles']
        if isinstance(tailles, list):
            produit.tailles = json.dumps(tailles[:10])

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
