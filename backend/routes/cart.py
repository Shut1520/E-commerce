from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import CartItem, Product, User, db

cart_bp = Blueprint('cart', __name__)


@cart_bp.route('', methods=['GET'])
@jwt_required()
def get_cart():
    user_id = int(get_jwt_identity())
    items = CartItem.query.filter_by(user_id=user_id).order_by(CartItem.date_ajout.desc()).all()
    return jsonify([item.to_dict() for item in items])


@cart_bp.route('', methods=['POST'])
@jwt_required()
def add_to_cart():
    user_id = int(get_jwt_identity())
    data = request.get_json()

    if not data or not data.get('product_id'):
        return jsonify({'error': 'product_id requis'}), 400

    try:
        product_id = int(data['product_id'])
        quantite = int(data.get('quantite', 1))
    except (ValueError, TypeError):
        return jsonify({'error': 'product_id et quantite doivent être des entiers'}), 400

    if quantite < 1 or quantite > 99:
        return jsonify({'error': 'La quantité doit être entre 1 et 99'}), 400

    product = Product.query.get(product_id)
    if not product:
        return jsonify({'error': 'Produit introuvable'}), 404

    taille = str(data.get('taille', '')).strip()[:10]
    couleur = str(data.get('couleur', '')).strip()[:50]

    existing = CartItem.query.filter_by(
        user_id=user_id,
        product_id=product_id,
        taille=taille,
        couleur=couleur
    ).first()

    if existing:
        new_qty = existing.quantite + quantite
        if new_qty > 99:
            return jsonify({'error': 'Quantité maximale atteinte (99)'}), 400
        existing.quantite = new_qty
    else:
        item = CartItem(
            user_id=user_id,
            product_id=product_id,
            quantite=quantite,
            taille=taille,
            couleur=couleur
        )
        db.session.add(item)

    db.session.commit()
    return jsonify({'message': 'Ajouté au panier'}), 201


@cart_bp.route('/<int:item_id>', methods=['PUT'])
@jwt_required()
def update_cart_item(item_id):
    user_id = int(get_jwt_identity())
    item = CartItem.query.filter_by(id=item_id, user_id=user_id).first()

    if not item:
        return jsonify({'error': 'Article introuvable'}), 404

    data = request.get_json()
    if data.get('quantite') is not None:
        item.quantite = max(1, int(data['quantite']))

    db.session.commit()
    return jsonify(item.to_dict())


@cart_bp.route('/<int:item_id>', methods=['DELETE'])
@jwt_required()
def remove_from_cart(item_id):
    user_id = int(get_jwt_identity())
    item = CartItem.query.filter_by(id=item_id, user_id=user_id).first()

    if not item:
        return jsonify({'error': 'Article introuvable'}), 404

    db.session.delete(item)
    db.session.commit()
    return jsonify({'message': 'Retiré du panier'})
