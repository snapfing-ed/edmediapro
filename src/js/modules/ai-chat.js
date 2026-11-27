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

    <section class="ai-chat-panel" id="aiChatPanel" aria-label="AI Resume Assistant">
      <header class="ai-chat-header">
        <div class="ai-chat-title-wrap">
          <div class="ai-chat-avatar"><i class="fas fa-sparkles" aria-hidden="true"></i></div>
          <div>
            <h3>Edward's AI Assistant</h3>
            <span>Grounded in Resume &amp; Projects</span>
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
        <button type="button" class="ai-chip" data-prompt="Is Edward open to internships or freelance work?">Availability &amp; hiring</button>
      </div>

      <form class="ai-chat-form" id="aiChatForm">
        <input
          type="text"
          id="aiChatInput"
          class="ai-chat-input"
          placeholder="Ask a recruiter question..."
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
    panel.classList.toggle('open', open);
    toggleBtn.setAttribute('aria-expanded', String(open));
    if (open) input.focus();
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
    if (chipsEl) chipsEl.style.display = 'none';

    input.value = '';
    input.disabled = true;
    sendBtn.disabled = true;

    const thinkingBubble = appendMessage('bot', 'Thinking...');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, history })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || 'Assistant unavailable.');
      }

      thinkingBubble.textContent = data.reply;
      history.push({ role: 'user', text: trimmed });
      history.push({ role: 'model', text: data.reply });
    } catch (err) {
      thinkingBubble.textContent =
        err.message.includes('Failed to fetch') || err.message.includes('404')
          ? 'The AI endpoint (/api/chat) requires running via "vercel dev" or deploying to Vercel with GEMINI_API_KEY set.'
          : `Note: ${err.message}`;
    } finally {
      input.disabled = false;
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
