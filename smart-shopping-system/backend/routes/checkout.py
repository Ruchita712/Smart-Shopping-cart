from flask import Blueprint, jsonify
from routes.cart import cart_items
from datetime import datetime

checkout_bp = Blueprint('checkout', __name__)

@checkout_bp.route('/checkout', methods=['POST'])
def checkout():
    user_cart = cart_items.get('user1', [])

    if not user_cart:
        return jsonify({"error": "Cart is empty"}), 400

    total = sum(item['price'] * item['quantity'] for item in user_cart)
    receipt = {
        "receipt_id": f"RCP{datetime.now().strftime('%Y%m%d%H%M%S')}",
        "date": datetime.now().strftime("%d %B %Y, %I:%M %p"),
        "items": user_cart,
        "total": round(total, 2),
        "saved": round(total * 0.05, 2),
        "payment": "Smart Checkout (QR Pay)",
        "status": "Payment Successful"
    }

    cart_items['user1'] = []
    return jsonify(receipt)