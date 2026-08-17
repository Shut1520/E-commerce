from models import User, Product, Order, OrderItem, db
from extensions import db
from datetime import datetime, timezone


def seed_data():
    if User.query.first() is not None:
        return

    admin = User(
        email='admin@styleshop.fr',
        nom='Administrateur',
        prenom='Admin',
        role='admin'
    )
    admin.set_password('admin123')
    db.session.add(admin)

    client = User(
        email='jean@email.com',
        nom='Dupont',
        prenom='Jean',
        role='client'
    )
    client.set_password('client123')
    db.session.add(client)

    produits_data = [
        {'nom': 'T-Shirt Blanc Premium', 'description': 'T-shirt en coton biologique peigné, coupe regular. Col rond renforcé, coutures doubles.', 'prix': 29.99, 'stock': 45, 'categorie': 'vetements', 'image_url': '/img/t-shirt_blanc.jpg'},
        {'nom': 'Jean Bleu Slim', 'description': 'Jean slim en denim stretch bleu foncé. 5 poches, fermeture zip. Taille standard.', 'prix': 49.99, 'stock': 12, 'categorie': 'vetements', 'image_url': '/img/jean_bleu.jpg'},
        {'nom': 'Sneakers Classic White', 'description': 'Sneakers en cuir blanc, semelle crantée. Style intemporel et confortable.', 'prix': 89.99, 'stock': 23, 'categorie': 'chaussures', 'image_url': '/img/sneakers.jpg'},
        {'nom': 'Casquette Street Noir', 'description': 'Casquette ajustable 6 panneaux, visière courbée. Broderie logo devant.', 'prix': 19.99, 'stock': 78, 'categorie': 'accessoires', 'image_url': '/img/casquette.jfif'},
        {'nom': 'Veste en Jean', 'description': 'Veste en jean classique, coupe droite. Boutons métal, poches poitrine.', 'prix': 79.99, 'stock': 8, 'categorie': 'vetements', 'image_url': '/img/veste_en_jean.jfif'},
        {'nom': 'Robe Fleurie', 'description': 'Robe légère à motifs fleuris, manches courtes. Taille élastiquée, coupe évasée.', 'prix': 44.99, 'stock': 30, 'categorie': 'vetements', 'image_url': '/img/robe_fleurie.jpg'},
        {'nom': 'Mocassins Cuir', 'description': 'Mocassins en cuir véritable, semelle cuir. Fabrication artisanale.', 'prix': 99.99, 'stock': 15, 'categorie': 'chaussures', 'image_url': '/img/mocassins_cuir.jfif'},
        {'nom': 'Sac à Main', 'description': 'Sac à main en similicuir, compartiment zippé. Bandoulière amovible.', 'prix': 59.99, 'stock': 34, 'categorie': 'accessoires', 'image_url': '/img/sac_a_main.jfif'},
        {'nom': 'Écharpe Cachemire', 'description': 'Écharpe en pur cachemire, finition franges. Douce et chaude.', 'prix': 34.99, 'stock': 22, 'categorie': 'accessoires', 'image_url': '/img/echarpe.jfif'},
        {'nom': 'Sweat à Capuche', 'description': 'Sweat molletonné, capuche doublée. Poche kangourou, cordon de serrage.', 'prix': 54.99, 'stock': 40, 'categorie': 'vetements', 'image_url': '/img/sweat_a_capuche.jfif'},
        {'nom': 'Talon Noir', 'description': 'Escarpins talon aiguille 8cm, bout pointu. Cuir verni.', 'prix': 69.99, 'stock': 18, 'categorie': 'chaussures', 'image_url': '/img/talon_noir.jfif'},
        {'nom': 'Montre Classique', 'description': 'Montre bracelet acier, cadran bleu. Mouvement quartz, étanche 50m.', 'prix': 129.99, 'stock': 7, 'categorie': 'accessoires', 'image_url': '/img/montre.jpg'},
    ]

    produits = []
    for p in produits_data:
        produit = Product(**p)
        db.session.add(produit)
        produits.append(produit)

    db.session.flush()

    order = Order(
        user_id=client.id,
        total=89.90,
        statut='livree',
        adresse='123 Rue de la Mode, Paris'
    )
    db.session.add(order)
    db.session.flush()

    db.session.add(OrderItem(commande_id=order.id, product_id=produits[0].id, quantite=2, prix_unitaire=29.99))
    db.session.add(OrderItem(commande_id=order.id, product_id=produits[1].id, quantite=1, prix_unitaire=49.99))

    order2 = Order(
        user_id=client.id,
        total=45.50,
        statut='livree',
        adresse='123 Rue de la Mode, Paris'
    )
    db.session.add(order2)
    db.session.flush()
    db.session.add(OrderItem(commande_id=order2.id, product_id=produits[8].id, quantite=1, prix_unitaire=34.99))

    db.session.commit()
    print('[OK] Donnees de demonstration ajoutees')
