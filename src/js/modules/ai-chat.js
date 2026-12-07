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
        <div class="ai-msg bot">Welcome to ED MEDIA PRO! Ask me about our printing &amp; document services, graphic design, or custom web, mobile, and software development.</div>
      </div>

      <div class="ai-chat-chips" id="aiChatChips">
        <button type="button" class="ai-chip" data-prompt="What printing and document services do you offer?">Printing &amp; documents</button>
        <button type="button" class="ai-chip" data-prompt="What graphic design and branding services does ED MEDIA PRO offer?">Graphic design</button>
        <button type="button" class="ai-chip" data-prompt="Can you build a website, mobile app, or custom software for my business?">Web &amp; software dev</button>
        <button type="button" class="ai-chip" data-prompt="How do I request a quote or place an order with ED MEDIA PRO?">Request a quote</button>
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

  const renderFormattedText = (container, text) => {
    container.replaceChildren();
    const cleaned = String(text || '').replace(/^#{1,4}\s+/gm, '');
    const lines = cleaned.split('\n');

    lines.forEach((line, idx) => {
      if (idx > 0) container.appendChild(document.createElement('br'));
      const normalized = line.replace(/^\s*[\*\-]\s+/, '• ');
      const parts = normalized.split(/(\*\*[^*]+\*\*)/g);
      parts.forEach((part) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          const strong = document.createElement('strong');
          strong.textContent = part.slice(2, -2);
          container.appendChild(strong);
        } else {
          container.appendChild(document.createTextNode(part));
        }
      });
    });
  };

  const appendMessage = (role, text) => {
    const div = document.createElement('div');
    div.className = `ai-msg ${role === 'user' ? 'user' : 'bot'}`;
    renderFormattedText(div, text);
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

      if (!res.ok) { const err = new Error(data.error || 'Assistant unavailable.'); err.status = res.status; throw err; }

      renderFormattedText(typingEl, data.reply);
      history.push({ role: 'user', text: trimmed }, { role: 'model', text: data.reply });
    } catch (err) { typingEl.textContent = err?.status === 429 ? 'I am receiving too many questions at once—please wait 15 seconds and ask again, or message us directly on WhatsApp (+260 775 948 814).' : 'AI assistant is temporarily busy. Please try again in a moment or contact Edward directly via WhatsApp (+260 775 948 814) or Email.';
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