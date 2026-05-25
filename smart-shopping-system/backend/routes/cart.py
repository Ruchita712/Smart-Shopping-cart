from flask import Blueprint, jsonify, request, session
from models.database import db, Product

cart_bp = Blueprint('cart', __name__)

cart_items = {}

@cart_bp.route('/cart', methods=['GET'])
def get_cart():
    user_cart = cart_items.get('user1', [])
    total = sum(item['price'] * item['quantity'] for item in user_cart)
    return jsonify({"items": user_cart, "total": round(total, 2)})

@cart_bp.route('/cart/add', methods=['POST'])
def add_to_cart():
    data = request.json
    product_id = data.get('product_id')
    product = Product.query.get_or_404(product_id)

    user_cart = cart_items.get('user1', [])

    for item in user_cart:
        if item['product_id'] == product_id:
            item['quantity'] += 1
            cart_items['user1'] = user_cart
            total = sum(i['price'] * i['quantity'] for i in user_cart)
            return jsonify({"message": "Quantity updated", "total": round(total, 2)})

    user_cart.append({
        "product_id": product.id,
        "name": product.name,
        "price": product.price,
        "aisle": product.aisle,
        "quantity": 1
    })
    cart_items['user1'] = user_cart
    total = sum(i['price'] * i['quantity'] for i in user_cart)
    return jsonify({"message": "Added to cart", "total": round(total, 2)})

@cart_bp.route('/cart/remove', methods=['POST'])
def remove_from_cart():
    data = request.json
    product_id = data.get('product_id')
    user_cart = cart_items.get('user1', [])
    cart_items['user1'] = [i for i in user_cart if i['product_id'] != product_id]
    total = sum(i['price'] * i['quantity'] for i in cart_items['user1'])
    return jsonify({"message": "Removed", "total": round(total, 2)})

@cart_bp.route('/cart/clear', methods=['POST'])
def clear_cart():
    cart_items['user1'] = []
    return jsonify({"message": "Cart cleared"})