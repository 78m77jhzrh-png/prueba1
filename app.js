class DracoApp {
    constructor() {
        this.initDOM();
        this.bindEvents();
        this.tokens = 0;
    }

    initDOM() {
        this.input = document.getElementById('user-input');
        this.sendBtn = document.getElementById('send-btn');
        this.chatFlow = document.getElementById('chat-conversation');
        this.newChat = document.getElementById('new-chat-btn');
    }

    bindEvents() {
        this.sendBtn.onclick = () => this.sendMessage();
        this.input.oninput = () => {
            this.input.style.height = 'auto';
            this.input.style.height = this.input.scrollHeight + 'px';
        };
        this.input.onkeydown = (e) => {
            if(e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        };
        this.newChat.onclick = () => location.reload();
    }

    async sendMessage() {
        const text = this.input.value.trim();
        if(!text) return;

        // Eliminar bienvenida si es el primer mensaje
        const welcome = document.querySelector('.gemini-welcome');
        if(welcome) welcome.remove();

        this.renderMessage(text, 'user');
        this.input.value = '';
        this.input.style.height = 'auto';

        await this.fetchOllama(text);
    }

    renderMessage(text, role) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${role}-message`;
        
        const avatar = role === 'bot' ? `<div class="bot-avatar">✨</div>` : '';
        const content = role === 'bot' ? this.formatBotResponse(text) : text;

        msgDiv.innerHTML = `
            ${role === 'bot' ? avatar : ''}
            <div class="msg-body">${content}</div>
        `;

        this.chatFlow.appendChild(msgDiv);
        this.chatFlow.scrollTo({ top: this.chatFlow.scrollHeight, behavior: 'smooth' });
        return msgDiv;
    }

    formatBotResponse(text) {
        // Renderizado de bloques de código estilo Gemini
        let html = text.replace(/```(\w+)?([\s\S]*?)```/g, (match, lang, code) => {
            return `<div class="code-block">
                <div class="code-header">${lang || 'code'}</div>
                <pre><code>${code.trim()}</code></pre>
            </div>`;
        });
        // Negritas y saltos
        html = html.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
        return html.replace(/\n/g, '<br>');
    }

    async fetchOllama(prompt) {
        // Crear indicador de carga (puntos suspensivos animados)
        const loadingDiv = this.renderMessage("...", 'bot');
        const body = loadingDiv.querySelector('.msg-body');

        try {
            const response = await fetch('http://127.0.0.1:11434/api/generate', {
                method: 'POST',
                body: JSON.stringify({
                    model: 'llama3',
                    prompt: `Eres Draco 2.9, una IA avanzada creada por Juan. Responde de forma elegante. Usuario: ${prompt}`,
                    stream: true
                })
            });

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let fullText = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                const json = JSON.parse(chunk);

                if (json.response) {
                    fullText += json.response;
                    body.innerHTML = this.formatBotResponse(fullText);
                    this.chatFlow.scrollTop = this.chatFlow.scrollHeight;
                }
            }
        } catch (e) {
            body.innerHTML = "❌ Error al conectar con el servidor local Draco 2.9.";
        }
    }
}

// Iniciar app
const app = new DracoApp();