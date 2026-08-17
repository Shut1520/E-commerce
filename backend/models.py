from extensions import db
from datetime import datetime, timezone
from werkzeug.security import generate_password_hash, check_password_hash

class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=False)
    nom = db.Column(db.String(80), nullable=False)
    prenom = db.Column(db.String(80), nullable=False)
    role = db.Column(db.String(20), default='client')
    date_inscription = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    panier = db.relationship('CartItem', backref='user', lazy=True, cascade='all, delete-orphan')
    commandes = db.relationship('Order', backref='user', lazy=True, cascade='all, delete-orphan')

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'nom': self.nom,
            'prenom': self.prenom,
            'role': self.role,
            'date_inscription': self.date_inscription.isoformat()
        }


class Product(db.Model):
    __tablename__ = 'products'

    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    prix = db.Column(db.Float, nullable=False)
    stock = db.Column(db.Integer, default=0)
    categorie = db.Column(db.String(50), nullable=False)
    image_url = db.Column(db.String(200), nullable=True)
    tailles = db.Column(db.Text, nullable=True)
    date_creation = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        import json
        taille_list = json.loads(self.tailles) if self.tailles else []
        return {
            'id': self.id,
            'nom': self.nom,
            'description': self.description,
            'prix': self.prix,
            'stock': self.stock,
            'categorie': self.categorie,
            'image_url': self.image_url,
            'tailles': taille_list,
            'date_creation': self.date_creation.isoformat()
        }


class Order(db.Model):
    __tablename__ = 'orders'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    total = db.Column(db.Float, nullable=False)
    statut = db.Column(db.String(20), default='en_attente')
    adresse = db.Column(db.Text, nullable=True)
    date_creation = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    articles = db.relationship('OrderItem', backref='commande', lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'total': self.total,
            'statut': self.statut,
            'adresse': self.adresse,
            'date_creation': self.date_creation.isoformat(),
            'articles': [a.to_dict() for a in self.articles],
            'utilisateur': self.user.to_dict() if self.user else None
        }


class OrderItem(db.Model):
    __tablename__ = 'order_items'

    id = db.Column(db.Integer, primary_key=True)
    commande_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    quantite = db.Column(db.Integer, nullable=False, default=1)
    prix_unitaire = db.Column(db.Float, nullable=False)

    produit = db.relationship('Product', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'product_id': self.product_id,
            'nom': self.produit.nom if self.produit else None,
            'quantite': self.quantite,
            'prix_unitaire': self.prix_unitaire,
            'total': self.quantite * self.prix_unitaire
        }


class CartItem(db.Model):
    __tablename__ = 'cart_items'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    quantite = db.Column(db.Integer, nullable=False, default=1)
    taille = db.Column(db.String(10), nullable=True)
    couleur = db.Column(db.String(50), nullable=True)
    date_ajout = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    produit = db.relationship('Product', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'product_id': self.product_id,
            'nom': self.produit.nom if self.produit else None,
            'prix': self.produit.prix if self.produit else 0,
            'quantite': self.quantite,
            'taille': self.taille,
            'couleur': self.couleur,
            'image_url': self.produit.image_url if self.produit else None,
            'stock': self.produit.stock if self.produit else 0
        }
