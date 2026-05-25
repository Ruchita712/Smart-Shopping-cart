from flask import Blueprint, jsonify, request
from models.database import db, Product

products_bp = Blueprint('products', __name__)

@products_bp.route('/products', methods=['GET'])
def get_products():
    search = request.args.get('search', '')
    if search:
        results = Product.query.filter(
            Product.name.ilike(f'%{search}%')
        ).all()
    else:
        results = Product.query.all()
    return jsonify([p.to_dict() for p in results])

@products_bp.route('/products/<int:id>', methods=['GET'])
def get_product(id):
    product = Product.query.get_or_404(id)
    return jsonify(product.to_dict())