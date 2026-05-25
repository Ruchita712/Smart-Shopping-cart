from flask import jsonify
from flask import Flask,jsonify,request
import qrcode
from ml.recommend import get_recommendations
from flask import Flask
from flask_cors import CORS
from models.database import db, Product
from routes.products import products_bp
from routes.cart import cart_bp
from routes.recommend import recommend_bp
from routes.checkout import checkout_bp

app = Flask(__name__,static_folder='static')
CORS(app)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///shopping.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

app.register_blueprint(products_bp)
app.register_blueprint(cart_bp)
app.register_blueprint(recommend_bp)
app.register_blueprint(checkout_bp)

@app.route('/')
def home():
    return {"message": "Smart Shopping API running"}


@app.route("/generate-payment")
def generate_payment():

    img = qrcode.make(
        "upi://pay?pa=test@upi&pn=SmartCart&am=500"
    )

    img.save("static/payment.png")

    return jsonify(
        {"image":"payment.png"}
    )


@app.route('/recommend/<product>')

def recommend(product):

    recommendations = get_recommendations(product)

    return jsonify(recommendations)
if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)
    