class DracoApp {
    constructor() {
        this.initDOM();
        this.bindEvents();
    }

    initDOM() {
        this.input = document.getElementById('user-input');
        this.sendBtn = document.getElementById('send-btn');
        this.chatFlow = document.getElementById('chat-conversation');
        this.newChatBtn = document.getElementById('new-chat-btn');
        this.menuToggle = document.getElementById('menu-toggle');
        this.mobileMenuToggle = document.getElementById('mobile-menu-toggle');
        this.sidePanel = document.getElementById('side-panel');
        this.inputContainer = document.getElementById('input-container');

        // Toolbar elements
        this.modeGeneral = document.getElementById('mode-general');
        this.modeProgramming = document.getElementById('mode-programming');
        this.modeGames = document.getElementById('mode-games');
        this.themeWarmBtn = document.getElementById('theme-warm');
        this.currentMode = 'general';
    }

    bindEvents() {
        this.sendBtn.onclick = () => this.sendMessage();
        
        this.input.addEventListener('input', () => {
            this.input.style.height = 'auto';
            this.input.style.height = Math.min(this.input.scrollHeight, 200) + 'px';
            this.toggleSendButton();
        });

        this.input.addEventListener('keydown', (e) => {
            if(e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (this.input.value.trim()) {
                    this.sendMessage();
                }
            }
        });

        this.newChatBtn.onclick = () => location.reload();
        
        if (this.menuToggle) {
            this.menuToggle.onclick = () => this.sidePanel.classList.toggle('collapsed');
        }
        
        if (this.mobileMenuToggle) {
            this.mobileMenuToggle.onclick = () => this.sidePanel.classList.toggle('open');
        }

        // Close sidebar on mobile when clicking outside
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768) {
                if (!this.sidePanel.contains(e.target) && !this.mobileMenuToggle.contains(e.target) && this.sidePanel.classList.contains('open')) {
                    this.sidePanel.classList.remove('open');
                }
            }
        });
        
        if (this.modeGeneral) {
            this.modeGeneral.onclick = () => this.setMode('general');
        }
        if (this.modeProgramming) {
            this.modeProgramming.onclick = () => this.setMode('programming');
        }
        if (this.modeGames) {
            this.modeGames.onclick = () => this.setMode('games');
        }
        if (this.themeWarmBtn) {
            this.themeWarmBtn.onclick = () => this.toggleWarmTheme();
        }

        // Add listeners to suggestion cards
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            card.onclick = () => {
                const title = card.querySelector('.card-title').textContent;
                const desc = card.querySelector('.card-desc').textContent;
                this.input.value = `${title} ${desc}`;
                this.toggleSendButton();
                this.input.focus();
                this.sendMessage();
            };
        });
    }

    setMode(mode) {
        this.currentMode = mode;
        const modes = ['general', 'programming', 'games'];
        modes.forEach(m => {
            const btn = document.getElementById(`mode-${m}`);
            if (btn) {
                if (m === mode) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            }
        });
        
        let modeName = "General";
        if (mode === 'programming') modeName = "Programación";
        if (mode === 'games') modeName = "Juegos";
        
        const welcome = document.querySelector('.gemini-welcome');
        if(welcome) welcome.style.display = 'none';
        
        this.renderMessage(`Modo cambiado a: **${modeName}**.`, 'bot');
    }

    toggleWarmTheme() {
        document.body.classList.toggle('theme-warm');
        const isWarm = document.body.classList.contains('theme-warm');
        if (isWarm) {
            this.themeWarmBtn.classList.add('active');
        } else {
            this.themeWarmBtn.classList.remove('active');
        }
    }

    toggleSendButton() {
        this.sendBtn.disabled = this.input.value.trim() === '';
    }

    async sendMessage() {
        const text = this.input.value.trim();
        if(!text) return;

        // Eliminar bienvenida si es el primer mensaje
        const welcome = document.querySelector('.gemini-welcome');
        if(welcome) welcome.style.display = 'none';

        this.renderMessage(text, 'user');
        this.input.value = '';
        this.input.style.height = 'auto';
        this.toggleSendButton();

        await this.fetchResponse(text);
    }

    getBotAvatar() {
        return `
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C12 2 12 9 19 12C12 15 12 22 12 22C12 22 12 15 5 12C12 9 12 2 12 2Z" fill="url(#paint0_linear)"/>
                <defs>
                    <linearGradient id="paint0_linear" x1="5" y1="12" x2="19" y2="12" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#4a8cf6"/>
                        <stop offset="0.5" stop-color="#9b72f3"/>
                        <stop offset="1" stop-color="#d96570"/>
                    </linearGradient>
                </defs>
            </svg>
        `;
    }

    renderMessage(text, role) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${role}-message`;
        
        let contentHtml = '';
        if (role === 'bot') {
            const avatar = `<div class="bot-avatar">${this.getBotAvatar()}</div>`;
            contentHtml = `
                ${avatar}
                <div class="msg-body">${text}</div>
            `;
        } else {
            contentHtml = `<div class="msg-body">${text}</div>`;
        }

        msgDiv.innerHTML = contentHtml;
        this.chatFlow.appendChild(msgDiv);
        this.scrollToBottom();
        return msgDiv;
    }

    formatBotResponse(text) {
        // Renderizado de bloques de código estilo Gemini
        let html = text.replace(/```(\w+)?([\s\S]*?)```/g, (match, lang, code) => {
            return `<div class="code-block">
                <div class="code-header">
                    <span>${lang || 'code'}</span>
                    <button class="copy-btn" onclick="navigator.clipboard.writeText(this.parentElement.nextElementSibling.innerText)"><i class="ph ph-copy"></i> Copiar código</button>
                </div>
                <pre><code>${this.escapeHtml(code.trim())}</code></pre>
            </div>`;
        });
        // Negritas
        html = html.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
        // Saltos de línea
        return html.replace(/\n/g, '<br>');
    }

    escapeHtml(unsafe) {
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }

    showLoader() {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message bot-message loader-message`;
        msgDiv.innerHTML = `
            <div class="bot-avatar">${this.getBotAvatar()}</div>
            <div class="msg-body">
                <div class="loading-indicator">
                    <span></span><span></span><span></span>
                </div>
            </div>
        `;
        this.chatFlow.appendChild(msgDiv);
        this.scrollToBottom();
        return msgDiv;
    }

    scrollToBottom() {
        this.chatFlow.scrollTo({ top: this.chatFlow.scrollHeight, behavior: 'smooth' });
    }

    async fetchResponse(prompt) {
        const loadingDiv = this.showLoader();

        try {
            // Intentamos usar el endpoint local de Ollama, pero si falla lo simulamos
            const response = await fetch('http://127.0.0.1:11434/api/generate', {
                method: 'POST',
                body: JSON.stringify({
                    model: 'llama3',
                    prompt: `Eres Draco 2.9, una IA avanzada creada por Juan. Responde de forma elegante. Usuario: ${prompt}`,
                    stream: true
                })
            });

            // Si llegamos aquí, la conexión funcionó
            loadingDiv.remove();
            const msgDiv = this.renderMessage('', 'bot');
            const body = msgDiv.querySelector('.msg-body');

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let fullText = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                const jsonParts = chunk.split('\n').filter(Boolean);
                
                for(const part of jsonParts) {
                    try {
                        const json = JSON.parse(part);
                        if (json.response) {
                            fullText += json.response;
                            body.innerHTML = this.formatBotResponse(fullText);
                            this.scrollToBottom();
                        }
                    } catch(e) {}
                }
            }
        } catch (e) {
            // Fallback simulado si Ollama no está corriendo
            loadingDiv.remove();
            
            // Simular typing
            const msgDiv = this.renderMessage('', 'bot');
            const body = msgDiv.querySelector('.msg-body');
            
            const simulatedText = "Lo siento, parece que no puedo conectar con el servidor local Draco 2.9 (Ollama). Por favor, asegúrate de que el servidor esté en ejecución en `http://127.0.0.1:11434`\n\nAquí tienes un ejemplo de cómo respondo con código:\n\n```javascript\nfunction saludar(nombre) {\n  console.log('Hola, ' + nombre);\n}\n```";
            
            let i = 0;
            const typeWriter = setInterval(() => {
                const currentText = simulatedText.substring(0, i);
                body.innerHTML = this.formatBotResponse(currentText);
                this.scrollToBottom();
                i++;
                if (i > simulatedText.length) {
                    clearInterval(typeWriter);
                }
            }, 20);
        }
    }
}

// Iniciar app
const app = new DracoApp();