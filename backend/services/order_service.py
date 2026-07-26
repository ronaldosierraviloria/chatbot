import json
import os

ORDERS_FILE = os.path.join(os.path.dirname(__file__), '../../database/ordenes.json')

def process_order(order_data):
    try:
        with open(ORDERS_FILE, 'r', encoding='utf-8') as f:
            orders = json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        orders = []

    order_data["id"] = len(orders) + 1
    orders.append(order_data)

    with open(ORDERS_FILE, 'w', encoding='utf-8') as f:
        json.dump(orders, f, indent=4, ensure_ascii=False)

    return order_data["id"]

def get_all_orders():
    try:
        with open(ORDERS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return []
