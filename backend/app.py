from flask import Flask, send_from_directory
from config import Config
from extensions import db, jwt, cors
import os

def create_app():
    app = Flask(__name__,
                static_folder=os.path.join(os.path.dirname(os.path.dirname(__file__))),
                static_url_path='')
    app.config.from_object(Config)

    db.init_app(app)
    jwt.init_app(app)
    cors.init_app(app, resources={r"/api/*": {"origins": "*"}})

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
        except:
            return send_from_directory(app.static_folder, 'index.html')

    with app.app_context():
        db.create_all()
        from seed import seed_data
        seed_data()

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)
