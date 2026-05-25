from flask import Blueprint, jsonify
from routes.cart import cart_items
import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
from ml.recommend import get_recommendations

recommend_bp = Blueprint('recommend', __name__)

@recommend_bp.route('/recommend', methods=['GET'])
def recommend():
    user_cart = cart_items.get('user1', [])
    cart_ids = [item['product_id'] for item in user_cart]
    recs = get_recommendations(cart_ids)
    return jsonify(recs)