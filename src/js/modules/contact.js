// src/js/modules/contact.js
const DIRECT_EMAIL = 'edmediapro07@gmail.com';
const WHATSAPP_NUMBER = '260775948814';

export function initContact() {
  const copyBtn = document.getElementById('copyEmailBtn');
  const form = document.getElementById('contactForm');
  const whatsappBtn = document.getElementById('sendWhatsAppBtn');
  const feedback = document.getElementById('formFeedback');

  const setFeedback = (html, type = 'info') => {
    if (!feedback) return;
    const colors = {
      success: '#4ade80',
      error: '#f87171',
      info: '#38bdf8'
    };
    feedback.style.color = colors[type] || colors.info;
    feedback.innerHTML = html;
  };

  // 1. One-click Copy Email
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(DIRECT_EMAIL);
      const original = copyBtn.innerHTML;
      copyBtn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> Copied!';
      setTimeout(() => {
        copyBtn.innerHTML = original;
      }, 2000);
    } catch {
      setFeedback(`Email: ${DIRECT_EMAIL}`, 'info');
    }
  });

  if (!form) return;

  const getFormValues = () => ({
    name: document.getElementById('senderName')?.value.trim() || '',
    email: document.getElementById('senderEmail')?.value.trim() || '',
    subject: document.getElementById('senderSubject')?.value.trim() || '',
    message: document.getElementById('senderMessage')?.value.trim() || ''
  });

  // 2. Send via WhatsApp (Pre-filled)
  whatsappBtn?.addEventListener('click', () => {
    const { name, email, subject, message } = getFormValues();

    if (!name || !message) {
      setFeedback('Please enter your name and message before sending via WhatsApp.', 'error');
      return;
    }

    const formattedText = [
      `Hello Edward, I'm reaching out from your portfolio website.`,
      ``,
      `*Name:* ${name}`,
      email ? `*Email:* ${email}` : null,
      subject ? `*Inquiry:* ${subject}` : null,
      `*Message:* ${message}`
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(formattedText)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    setFeedback('Opening WhatsApp with your pre-filled message...', 'success');
  });

  // 3. Send via Direct Mail Service (mailto + Gmail Web fallback)
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { name, email, subject, message } = getFormValues();

    if (!name || !message) {
      setFeedback('Please enter your name and message first.', 'error');
      return;
    }

    const mailSubject = subject ? `[Portfolio] ${subject}` : `[Portfolio Inquiry] from ${name}`;
    const mailBody = [
      `Hi Edward,`,
      ``,
      message,
      ``,
      `---`,
      `From: ${name}`,
      email ? `Reply-To: ${email}` : null
    ]
      .filter(Boolean)
      .join('\n');

    const encodedSubject = encodeURIComponent(mailSubject);
    const encodedBody = encodeURIComponent(mailBody);

    const mailtoUrl = `mailto:${DIRECT_EMAIL}?subject=${encodedSubject}&body=${encodedBody}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${DIRECT_EMAIL}&su=${encodedSubject}&body=${encodedBody}`;

    window.location.href = mailtoUrl;

    setFeedback(
      `Opening your email app... No default mail app? <a href="${gmailUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:600;color:#818cf8;">Open in Gmail Web</a>`,
      'success'
    );
  });
}