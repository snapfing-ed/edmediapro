// src/js/modules/contact.js
const DIRECT_EMAIL = 'edmediapro07@gmail.com';
const WHATSAPP_NUMBER = '260775948814';

export function initContact() {
  const copyBtn = document.getElementById('copyEmailBtn');
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('contactSubmitBtn');
  const whatsappBtn = document.getElementById('sendWhatsAppBtn');
  const feedback = document.getElementById('formFeedback');

  const setFeedback = (msg, type = 'info') => {
    if (!feedback) return;
    const colors = {
      success: '#15803d',
      error: '#b91c1c',
      info: '#0f2544'
    };
    feedback.style.color = colors[type] || colors.info;
    feedback.textContent = msg;
  };

  // 1. Copy Official Email
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(DIRECT_EMAIL);
      const original = copyBtn.innerHTML;
      copyBtn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> Copied!';
      setTimeout(() => {
        copyBtn.innerHTML = original;
      }, 2000);
    } catch {
      setFeedback('Email: ' + DIRECT_EMAIL, 'info');
    }
  });

  if (!form) return;

  // 2. Direct In-Browser Email Delivery via /api/contact (User stays on page)
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('senderName')?.value.trim() || '';
    const email = document.getElementById('senderEmail')?.value.trim() || '';
    const subject = document.getElementById('senderSubject')?.value.trim() || 'General Inquiry';
    const message = document.getElementById('senderMessage')?.value.trim() || '';

    if (!name || !email || !message) {
      setFeedback('Please fill in your name, contact details, and project description.', 'error');
      return;
    }

    const originalHTML = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending...';
    setFeedback('Sending your quote request directly to ED MEDIA PRO...', 'info');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to send message.');
      }

      setFeedback('Sent! Your quote request was delivered straight to ED MEDIA PRO. We will get back to you shortly.', 'success');
      form.reset();
    } catch (err) {
      setFeedback(err.message, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalHTML;
    }
  });

  // 3. Optional Pre-filled WhatsApp Handoff
  whatsappBtn?.addEventListener('click', () => {
    const name = document.getElementById('senderName')?.value.trim() || '';
    const email = document.getElementById('senderEmail')?.value.trim() || '';
    const subject = document.getElementById('senderSubject')?.value.trim() || '';
    const message = document.getElementById('senderMessage')?.value.trim() || '';

    if (!name || !message) {
      setFeedback('Please enter your name and message before sending via WhatsApp.', 'error');
      return;
    }

    const text = [
      'Hello ED MEDIA PRO, I am requesting a quote from your website.',
      '',
      '*Name:* ' + name,
      email ? '*Contact:* ' + email : null,
      subject ? '*Service:* ' + subject : null,
      '*Details:* ' + message
    ]
      .filter(Boolean)
      .join('\n');

    window.open('https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
  });
}