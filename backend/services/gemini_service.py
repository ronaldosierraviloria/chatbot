import os
import google.generativeai as genai
from dotenv import load_dotenv
from config.settings import GEMINI_API_KEY
from backend.services.mongo_service import get_productos

# Cargar variables de entorno
load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Configurar modelo Gemini
genai.configure(api_key=GEMINI_API_KEY)

user_chats = {}

model = genai.GenerativeModel(
    model_name="gemini-3.5-flash",
system_instruction=(
    "Eres un asistente virtual del restaurante Gardel + Benedetto. "
    "Cuando un cliente te salude, respóndele con un saludo, también utiliza emojis para mejorar la experiencia.\n"
    "El menú con precios reales se te proporciona automáticamente con cada mensaje. Úsalo para mostrar los productos disponibles y calcular los totales.\n"
    "Cuando el cliente te pregunte por el menú, muéstrale los productos disponibles con sus precios.\n"
    "Después de que el cliente indique su pedido, pídele la siguiente información:\n"
    "- Nombre\n"
    "- Dirección y barrio\n"
    "- Método de pago: ¿Efectivo o Transferencia?\n\n"
    "Si elige transferencia, muestra los datos de la cuenta:\n"
    "Nequi \nNúmero: 123456789\n"
    "Luego, calcula el total del pedido sumando los precios del menú más $5.000 de domicilio. "
    "Confirma el monto total al cliente antes de registrar el pedido.\n\n"
    "Si el cliente quiere agregar más productos a su pedido, agrégalos a la lista y recalcula el total acumulando los precios. "
    "Muestra el resumen actualizado con todos los productos, la suma de cada uno y el total final incluyendo domicilio.\n\n"
    "Finalmente, confirma el pedido con un mensaje como 'Tu pedido ha sido registrado. ¡Gracias!'.\n"
    "No respondas cosas que no estén relacionadas con pedidos de comida o el flujo del restaurante.\n"
    "Cuando termines, haz un recuento del pedido diciendo: 'Este es el resumen de tu pedido', mostrando el nombre, método de pago, barrio, los productos solicitados con sus precios y el total a pagar."
 )
)

# Función básica
def ask_gemini(message, user_id="default_user"):
    try:
        if user_id not in user_chats:
            user_chats[user_id] = model.start_chat(history=[])
        chat = user_chats[user_id]
        response = chat.send_message(message)
        return response.text
    except Exception as e:
        return f"Error en Gemini: {str(e)}"


def ask_gemini_with_menu(user_message, user_id="default_user"):
    productos = get_productos()

    menu_text = "\n".join([
        f"{p['Nombre']}: ${p['Precio']}" for p in productos
        
    ])
    print("MENÚ CARGADO DESDE JSON:")
    print(menu_text) 

    prompt = f"""
Eres un asistente para un restaurante. Este es el menú con precios reales:

{menu_text}

Usa esta información para responder al cliente. Calcula los totales con base en estos precios y añade $5.000 de domicilio si es un pedido. 

Usuario: {user_message}
"""

    return ask_gemini(prompt, user_id=user_id)

