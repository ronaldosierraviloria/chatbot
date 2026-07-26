const API_URL = 'http://localhost:5000/chat';
let userId = localStorage.getItem('chatbot_user_id') || generateUserId();

function generateUserId() {
    const id = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('chatbot_user_id', id);
    return id;
}

function getCurrentTime() {
    return new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
}

function sendMessage() {
    const input = document.getElementById('user-input');
    const message = input.value.trim();
    if (!message) return;

    addMessageToChat('user', message);
    input.value = '';
    input.focus();

    showTypingIndicator();

    fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
            message: message,
            user_id: userId 
        })
    })
    .then(res => {
        if (!res.ok) {
            throw new Error('Error en la respuesta del servidor');
        }
        return res.json();
    })
    .then(data => {
        hideTypingIndicator();
        if (data.response) {
            addMessageToChat('bot', data.response);
        } else {
            addMessageToChat('bot', 'Lo siento, no pude procesar tu mensaje. Intenta de nuevo.');
        }
    })
    .catch(err => {
        hideTypingIndicator();
        addMessageToChat('error', 'Error al comunicarse con el servidor. Verifica que el backend esté activo.');
        console.error('Error:', err);
    });
}

function addMessageToChat(sender, message) {
    const messagesDiv = document.getElementById('messages');
    const messageElem = document.createElement('div');
    
    if (sender === 'error') {
        messageElem.className = 'message error-message';
    } else {
        messageElem.className = 'message ' + (sender === 'user' ? 'user-message' : 'bot-message');
    }

    const linkifiedMessage = message.replace(
        /(https?:\/\/[^\s]+)/g,
        `<a href="$1" target="_blank" class="chat-link">$1</a>`
    );

    const time = getCurrentTime();
    const timeHtml = `<div class="message-time">${time}</div>`;

    messageElem.innerHTML = linkifiedMessage + timeHtml;

    messagesDiv.appendChild(messageElem);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function showTypingIndicator() {
    const messagesDiv = document.getElementById('messages');
    const typing = document.createElement('div');
    typing.id = 'typing';
    typing.className = 'message bot-message';
    typing.innerHTML = `<div class="typing-indicator">
        <span></span><span></span><span></span>
    </div>`;
    messagesDiv.appendChild(typing);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function hideTypingIndicator() {
    const typing = document.getElementById('typing');
    if (typing) typing.remove();
}

document.addEventListener('DOMContentLoaded', function() {
    const input = document.getElementById('user-input');
    input.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    input.focus();
});
