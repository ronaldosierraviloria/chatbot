import time
from flask import Blueprint, request, jsonify
from backend.services.gemini_service import ask_gemini_with_menu
from backend.services.mongo_service import guardar_pedido, get_all_orders, get_productos
from backend.services.stats_service import stats_service

chatbot_bp = Blueprint('chatbot', __name__)

@chatbot_bp.route('/chat', methods=['POST'])
def chat():
    data = request.get_json()
    user_message = data.get('message', '')
    user_id = data.get('user_id', 'default_user')

    start_time = time.time()
    bot_reply = ask_gemini_with_menu(user_message, user_id=user_id)
    response_time = time.time() - start_time

    stats_service.record_request(response_time)

    if any(palabra in bot_reply.lower() for palabra in ["resumen de tu pedido", "pedido ha sido registrado", "gracias por tu pedido"]):
        stats_service.record_order()
        pedido = {
            "user_id": user_id,
            "confirmacion": bot_reply
        }
        guardar_pedido(pedido)

    return jsonify({'response': bot_reply})


@chatbot_bp.route("/order", methods=["POST"])
def create_order():
    order_data = request.get_json()
    if not order_data:
        return jsonify({"error": "Datos del pedido no enviados"}), 400

    try:
        stats_service.record_order()
        order_id = guardar_pedido(order_data)
        return jsonify({"message": "Pedido guardado", "order_id": order_id}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@chatbot_bp.route('/orders', methods=['GET'])
def get_orders():
    orders = get_all_orders()
    return jsonify(orders), 200


@chatbot_bp.route('/menu', methods=['GET'])
def get_menu_route():
    try:
        menu = get_productos()
        return jsonify(menu), 200
    except Exception as e:
        print(f"Error fetching menu: {e}")
        return jsonify({"error": "Error retrieving menu"}), 500
