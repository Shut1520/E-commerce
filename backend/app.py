from flask import Flask, send_from_directory
from config import Config
from extensions import db, jwt, cors, limiter
import os
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def create_app():
    app = Flask(__name__,
                static_folder=os.path.join(os.path.dirname(os.path.dirname(__file__))),
                static_url_path='')
    app.config.from_object(Config)

    db.init_app(app)
    jwt.init_app(app)
    cors.init_app(app, resources={r"/api/*": {"origins": app.config['CORS_ORIGINS']}})
    limiter.init_app(app)

    from routes.auth import auth_bp
    from routes.products import products_bp
    from routes.cart import cart_bp
    from routes.orders import orders_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(products_bp, url_prefix='/api/produits')
    app.register_blueprint(cart_bp, url_prefix='/api/panier')
    app.register_blueprint(orders_bp, url_prefix='/api/commandes')

    @app.route('/')
    def index():
        return send_from_directory(app.static_folder, 'index.html')

    @app.route('/<path:path>')
    def static_files(path):
        if path.startswith('api/'):
            from flask import jsonify
            return jsonify({'error': 'Not found'}), 404
        try:
            return send_from_directory(app.static_folder, path)
        except Exception as e:
            logger.warning(f'File not found: {path}')
            return send_from_directory(app.static_folder, 'index.html')

    with app.app_context():
        db.create_all()
        try:
            db.session.execute(db.text('ALTER TABLE products ADD COLUMN tailles TEXT'))
            db.session.commit()
        except Exception:
            db.session.rollback()
        try:
            db.session.execute(db.text("UPDATE products SET tailles='[\"XS\",\"S\",\"M\",\"L\",\"XL\"]' WHERE categorie='vetements' AND tailles IS NULL"))
            db.session.execute(db.text("UPDATE products SET tailles='[\"38\",\"39\",\"40\",\"41\",\"42\",\"43\"]' WHERE categorie='chaussures' AND tailles IS NULL"))
            db.session.execute(db.text("UPDATE products SET tailles='[\"S\",\"M\",\"L\"]' WHERE categorie='accessoires' AND tailles IS NULL"))
            db.session.commit()
        except Exception:
            db.session.rollback()
        from seed import seed_data
        seed_data()

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=False, port=5000)
