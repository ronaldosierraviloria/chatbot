import sys
import os
from flask import Flask
from flasgger import Swagger
from backend.controllers.chatbot_controller import chatbot_bp
from backend.controllers.admin_controller import admin_bp
from flask_cors import CORS
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

app = Flask(__name__)
CORS(app)  
swagger = Swagger(app, template_file='swagger.yaml')

app.register_blueprint(chatbot_bp)
app.register_blueprint(admin_bp)

if __name__ == '__main__':
    app.run(debug=True)