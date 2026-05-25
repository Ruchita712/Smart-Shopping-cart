products = {

    "Amul Milk 1L": ["Bread", "Eggs"],

    "Rice 5kg": ["Toor Dal 1kg", "Salt 1kg"],

    "Bread": ["Butter", "Jam"],

    "Sunflower Oil 1L": ["Rice 5kg", "Salt 1kg"]

}


def get_recommendations(product):

    return products.get(product, [])