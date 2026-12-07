import { useEffect, useRef, useState } from 'react';

const suggestions = [
  'What printing and document services do you offer?',
  'What graphic design services are available?',
  'Can you build a website or custom software?',
  'How do I request a quote?'
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const messagesRef = useRef(null);

  useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [history, busy]);

  const send = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    setMessage('');
    setBusy(true);
    setHistory((current) => [...current, { role: 'user', text: trimmed }, { role: 'bot', text: 'Typing...' }]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, history: history.map((item) => ({ role: item.role === 'bot' ? 'model' : 'user', text: item.text })) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Assistant unavailable.');

      setHistory((current) => [...current.slice(0, -1), { role: 'bot', text: data.reply }]);
    } catch {
      setHistory((current) => [...current.slice(0, -1), { role: 'bot', text: 'Ask ED is temporarily offline. Please contact ED MEDIA PRO via WhatsApp (+260 775 948 814) or email edmediapro7@gmail.com.' }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className="ai-chat-launcher" aria-expanded={open} aria-controls="aiChatPanel" onClick={() => setOpen((value) => !value)}>
        <i className="fas fa-comments" aria-hidden="true" /> <span>Ask ED</span>
      </button>

      {open && (
        <section className="ai-chat-panel open" id="aiChatPanel" aria-label="ED MEDIA PRO Assistant">
          <header className="ai-chat-header">
            <div className="ai-chat-title-wrap"><div className="ai-chat-avatar"><i className="fas fa-headset" /></div><div><h3>Ask ED</h3><span>ED MEDIA PRO Service Desk</span></div></div>
            <button type="button" className="ai-chat-close" aria-label="Close Ask ED chat" onClick={() => setOpen(false)}><i className="fas fa-times" /></button>
          </header>
          <div className="ai-chat-messages" ref={messagesRef} role="log" aria-live="polite">
            {history.length === 0 && <div className="ai-msg bot">Welcome to ED MEDIA PRO! Ask me about printing, document services, graphic design, websites, or software development.</div>}
            {history.map((item, index) => <div className={`ai-msg ${item.role}`} key={`${item.role}-${index}`}>{item.text}</div>)}
          </div>
          <div className="ai-chat-chips">{suggestions.map((suggestion) => <button type="button" className="ai-chip" key={suggestion} onClick={() => send(suggestion)}>{suggestion}</button>)}</div>
          <form className="ai-chat-form" onSubmit={(event) => { event.preventDefault(); send(message); }}>
            <input className="ai-chat-input" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1000} placeholder="Ask about printing, design, or software..." disabled={busy} />
            <button type="submit" className="ai-chat-send" aria-label="Send message" disabled={busy}><i className="fas fa-paper-plane" /></button>
          </form>
        </section>
      )}
    </>
  );
}
