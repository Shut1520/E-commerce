from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Order, OrderItem, CartItem, Product, User, db
from datetime import datetime, timezone

orders_bp = Blueprint('orders', __name__)


def is_admin():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    return user and user.role == 'admin'


@orders_bp.route('', methods=['POST'])
@jwt_required()
def create_order():
    user_id = int(get_jwt_identity())
    cart_items = CartItem.query.filter_by(user_id=user_id).all()

    if not cart_items:
        return jsonify({'error': 'Panier vide'}), 400

    total = 0
    order_items_data = []

    for item in cart_items:
        product = Product.query.get(item.product_id)
        if not product or product.stock < item.quantite:
            return jsonify({'error': f'Stock insuffisant pour {product.nom if product else "inconnu"}'}), 400

        prix = product.prix * item.quantite
        total += prix
        order_items_data.append({
            'product_id': product.id,
            'quantite': item.quantite,
            'prix_unitaire': product.prix
        })

    livraison = 4.90 if total < 50 else 0
    total += livraison

    data = request.get_json() or {}
    adresse = data.get('adresse', '')

    order = Order(
        user_id=user_id,
        total=round(total, 2),
        statut='en_attente',
        adresse=adresse
    )
    db.session.add(order)
    db.session.flush()

    for oi in order_items_data:
        item = OrderItem(
            commande_id=order.id,
            product_id=oi['product_id'],
            quantite=oi['quantite'],
            prix_unitaire=oi['prix_unitaire']
        )
        db.session.add(item)

        product = Product.query.get(oi['product_id'])
        product.stock -= oi['quantite']

    CartItem.query.filter_by(user_id=user_id).delete()
    db.session.commit()

    return jsonify(order.to_dict()), 201


@orders_bp.route('', methods=['GET'])
@jwt_required()
def list_orders():
    user_id = int(get_jwt_identity())

    if is_admin():
        orders = Order.query.order_by(Order.date_creation.desc()).all()
    else:
        orders = Order.query.filter_by(user_id=user_id).order_by(Order.date_creation.desc()).all()

    return jsonify([o.to_dict() for o in orders])


@orders_bp.route('/<int:order_id>', methods=['GET'])
@jwt_required()
def get_order(order_id):
    user_id = int(get_jwt_identity())
    order = Order.query.get(order_id)

    if not order:
        return jsonify({'error': 'Commande introuvable'}), 404

    if order.user_id != user_id and not is_admin():
        return jsonify({'error': 'Accès interdit'}), 403

    return jsonify(order.to_dict())


@orders_bp.route('/<int:order_id>/statut', methods=['PUT'])
@jwt_required()
def update_status(order_id):
    if not is_admin():
        return jsonify({'error': 'Accès réservé aux administrateurs'}), 403

    order = Order.query.get(order_id)
    if not order:
        return jsonify({'error': 'Commande introuvable'}), 404

    data = request.get_json()
    if not data or not data.get('statut'):
        return jsonify({'error': 'Statut requis'}), 400

    valid_statuses = ['en_attente', 'preparation', 'expediee', 'livree', 'annulee']
    if data['statut'] not in valid_statuses:
        return jsonify({'error': f'Statut invalide. Valeurs: {", ".join(valid_statuses)}'}), 400

    order.statut = data['statut']
    db.session.commit()
    return jsonify(order.to_dict())


# ─── ADMIN STATS ───

@orders_bp.route('/admin/stats', methods=['GET'])
@jwt_required()
def admin_stats():
    if not is_admin():
        return jsonify({'error': 'Accès réservé aux administrateurs'}), 403

    total_ventes = db.session.query(db.func.sum(Order.total)).scalar() or 0
    total_commandes = Order.query.count()
    total_clients = User.query.filter_by(role='client').count()
    total_produits = Product.query.count()

    commandes_recentes = Order.query.order_by(Order.date_creation.desc()).limit(5).all()

    return jsonify({
        'total_ventes': round(total_ventes, 2),
        'total_commandes': total_commandes,
        'total_clients': total_clients,
        'total_produits': total_produits,
        'commandes_recentes': [o.to_dict() for o in commandes_recentes]
    })
