// src/js/modules/ai-chat.js
export function initAIChat() {
  const mount = document.getElementById('aiChatWidget');
  if (!mount) return;

  const history = [];

  mount.innerHTML = `
    <button type="button" class="ai-chat-launcher" id="aiChatToggle" aria-expanded="false" aria-controls="aiChatPanel">
      <i class="fas fa-robot" aria-hidden="true"></i>
      <span>Ask AI About Edward</span>
    </button>

    <section class="ai-chat-panel" id="aiChatPanel" aria-label="AI Resume Assistant" aria-hidden="true" hidden>
      <header class="ai-chat-header">
        <div class="ai-chat-title-wrap">
          <div class="ai-chat-avatar"><i class="fas fa-sparkles" aria-hidden="true"></i></div>
          <div>
            <h3>Edward's AI Assistant</h3>
            <span>Grounded in Experience &amp; Projects</span>
          </div>
        </div>
        <button type="button" class="ai-chat-close" id="aiChatClose" aria-label="Close AI chat">
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </header>

      <div class="ai-chat-messages" id="aiChatMessages" role="log" aria-live="polite">
        <div class="ai-msg bot">Hi! I'm Edward Jr. Kasongo's portfolio assistant. Ask me about his full-stack tech stack, AgriTech hackathon build, Java systems, or ED MEDIA PRO design services.</div>
      </div>

      <div class="ai-chat-chips" id="aiChatChips">
        <button type="button" class="ai-chip" data-prompt="What is Edward's core tech stack?">Core tech stack?</button>
        <button type="button" class="ai-chip" data-prompt="Tell me about AgriTech Smart Service.">AgriTech project</button>
        <button type="button" class="ai-chip" data-prompt="Is Edward open to roles or freelance work?">Availability &amp; hiring</button>
      </div>

      <form class="ai-chat-form" id="aiChatForm">
        <input
          type="text"
          id="aiChatInput"
          class="ai-chat-input"
          placeholder="Ask a question..."
          maxlength="1000"
          required
        >
        <button type="submit" class="ai-chat-send" id="aiChatSend" aria-label="Send message">
          <i class="fas fa-paper-plane" aria-hidden="true"></i>
        </button>
      </form>
    </section>
  `;

  const toggleBtn = document.getElementById('aiChatToggle');
  const closeBtn = document.getElementById('aiChatClose');
  const panel = document.getElementById('aiChatPanel');
  const messagesEl = document.getElementById('aiChatMessages');
  const chipsEl = document.getElementById('aiChatChips');
  const form = document.getElementById('aiChatForm');
  const input = document.getElementById('aiChatInput');
  const sendBtn = document.getElementById('aiChatSend');

  const setOpen = (open) => {
    if (open) {
      panel.removeAttribute('hidden');
      panel.setAttribute('aria-hidden', 'false');
      panel.classList.add('open');
      toggleBtn.setAttribute('aria-expanded', 'true');
      input.focus();
    } else {
      panel.classList.remove('open');
      panel.setAttribute('aria-hidden', 'true');
      panel.setAttribute('hidden', '');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.focus();
    }
  };

  toggleBtn.addEventListener('click', () => setOpen(!panel.classList.contains('open')));
  closeBtn.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('open')) setOpen(false);
  });

  const appendMessage = (role, text) => {
    const div = document.createElement('div');
    div.className = `ai-msg ${role === 'user' ? 'user' : 'bot'}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  };

  const sendPrompt = async (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    appendMessage('user', trimmed);
    input.value = '';
    sendBtn.disabled = true;

    const typingEl = appendMessage('bot', 'Thinking...');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, history })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Assistant unavailable.');
      }

      typingEl.textContent = data.reply;
      history.push({ role: 'user', text: trimmed }, { role: 'model', text: data.reply });
    } catch {
      typingEl.textContent =
        'AI assistant is offline right now. You can contact Edward directly via Email or WhatsApp in the Contact section.';
    } finally {
      sendBtn.disabled = false;
      input.focus();
    }
  };

  chipsEl?.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-prompt]');
    if (chip) sendPrompt(chip.dataset.prompt);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    sendPrompt(input.value);
  });
}