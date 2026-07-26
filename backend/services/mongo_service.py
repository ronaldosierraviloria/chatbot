import json
import os

PRODUCTOS_FILE = os.path.join(os.path.dirname(__file__), '../../database/productos.json')
ORDENES_FILE = os.path.join(os.path.dirname(__file__), '../../database/ordenes.json')

def get_productos():
    with open(PRODUCTOS_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)

def save_productos(productos):
    with open(PRODUCTOS_FILE, 'w', encoding='utf-8') as f:
        json.dump(productos, f, indent=4, ensure_ascii=False)

def guardar_pedido(pedido):
    try:
        with open(ORDENES_FILE, 'r', encoding='utf-8') as f:
            ordenes = json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        ordenes = []

    pedido["id"] = len(ordenes) + 1
    ordenes.append(pedido)

    with open(ORDENES_FILE, 'w', encoding='utf-8') as f:
        json.dump(ordenes, f, indent=4, ensure_ascii=False)

    return str(pedido["id"])

def get_all_orders():
    try:
        with open(ORDENES_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return []
