// src/js/modules/contact.js
const WEB3FORMS_KEY = 'YOUR_WEB3FORMS_ACCESS_KEY'; // Replace with your free key from web3forms.com

export function initContact() {
  const copyBtn = document.getElementById('copyEmailBtn');
  const emailEl = document.getElementById('emailAddress');

  if (copyBtn && emailEl) {
    copyBtn.addEventListener('click', async () => {
      const email = emailEl.textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
        const originalHTML = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> Copied!';
        setTimeout(() => {
          copyBtn.innerHTML = originalHTML;
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('contactSubmitBtn');
  const feedback = document.getElementById('formFeedback');

  if (!form || !submitBtn || !feedback) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const subject = String(formData.get('subject') || '').trim();
    const message = String(formData.get('message') || '').trim();

    if (WEB3FORMS_KEY === 'YOUR_WEB3FORMS_ACCESS_KEY') {
      feedback.style.color = '#fbbf24';
      feedback.textContent =
        'Add your free Web3Forms access key in src/js/modules/contact.js to enable direct inbox delivery, or click Copy above to email edmediapro07@gmail.com.';
      return;
    }

    const originalBtnHTML = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending...';
    feedback.textContent = '';

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          name,
          email,
          subject: `[Portfolio] ${subject}`,
          message
        })
      });

      const result = await response.json();

      if (result.success) {
        feedback.style.color = '#4ade80';
        feedback.textContent = 'Message sent! Edward will get back to you shortly.';
        form.reset();
      } else {
        throw new Error(result.message || 'Submission failed');
      }
    } catch {
      feedback.style.color = '#f87171';
      feedback.textContent =
        'Could not send right now. Please copy edmediapro07@gmail.com or reach out via WhatsApp.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHTML;
    }
  });
}
