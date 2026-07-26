from flask import Blueprint, request, jsonify
from backend.services.stats_service import stats_service
from backend.services.mongo_service import get_productos, save_productos
import json
import os

admin_bp = Blueprint('admin', __name__)

PRODUCTOS_FILE = os.path.join(os.path.dirname(__file__), '../../database/productos.json')

@admin_bp.route('/admin/stats', methods=['GET'])
def get_stats():
    try:
        stats = stats_service.get_stats()
        return jsonify(stats), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@admin_bp.route('/admin/products', methods=['GET'])
def get_products():
    try:
        products = get_productos()
        return jsonify(products), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@admin_bp.route('/admin/products', methods=['POST'])
def add_product():
    try:
        data = request.get_json()
        if not data or 'Nombre' not in data or 'Precio' not in data:
            return jsonify({"error": "Nombre y Precio son requeridos"}), 400

        products = get_productos()
        
        new_product = {
            "Nombre": data['Nombre'],
            "Precio": int(data['Precio'])
        }
        
        products.append(new_product)
        save_productos(products)
        
        return jsonify({"message": "Producto agregado", "product": new_product}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@admin_bp.route('/admin/products/<int:index>', methods=['PUT'])
def update_product(index):
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "Datos no proporcionados"}), 400

        products = get_productos()
        
        if index < 0 or index >= len(products):
            return jsonify({"error": "Producto no encontrado"}), 404

        if 'Nombre' in data:
            products[index]['Nombre'] = data['Nombre']
        if 'Precio' in data:
            products[index]['Precio'] = int(data['Precio'])

        save_productos(products)
        
        return jsonify({"message": "Producto actualizado", "product": products[index]}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@admin_bp.route('/admin/products/<int:index>', methods=['DELETE'])
def delete_product(index):
    try:
        products = get_productos()
        
        if index < 0 or index >= len(products):
            return jsonify({"error": "Producto no encontrado"}), 404

        deleted_product = products.pop(index)
        save_productos(products)
        
        return jsonify({"message": "Producto eliminado", "product": deleted_product}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
