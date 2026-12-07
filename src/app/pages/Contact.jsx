import { useEffect, useState } from 'react';
import AppLayout from '../components/AppLayout.jsx';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: 'Printing & Document Services', message: '' });
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const service = new URLSearchParams(window.location.search).get('service');
    if (service) setForm((current) => ({ ...current, subject: service }));
  }, []);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setFeedback('Sending your quote request...');
    try {
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to send message.');
      setFeedback('Sent! ED MEDIA PRO will get back to you shortly.');
      setForm({ name: '', email: '', subject: 'Printing & Document Services', message: '' });
    } catch (error) {
      setFeedback(error.message);
    }
  };

  const sendWhatsApp = () => {
    if (!form.name || !form.message) { setFeedback('Please enter your name and message.'); return; }
    const text = `Hello ED MEDIA PRO, I am requesting a quote.\n\nName: ${form.name}\nContact: ${form.email}\nService: ${form.subject}\nDetails: ${form.message}`;
    window.open(`https://wa.me/260775948814?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const copyEmail = async () => { try { await navigator.clipboard.writeText('edmediapro7@gmail.com'); setFeedback('Email address copied.'); } catch { setFeedback('Email: edmediapro7@gmail.com'); } };

  return (
    <AppLayout>
      <section className="page-banner"><div className="page-banner-inner"><span className="section-eyebrow">Quote & Order Desk</span><h1>Start Your Print, Design, or Software Project</h1><p>Reach out directly on WhatsApp for urgent printing, or send your design and software specifications below.</p></div></section>
      <section className="section"><div className="section-container contact-grid">
        <div className="contact-stack">
          <div className="contact-card"><div className="contact-card-head"><div className="icon-box"><i className="fab fa-whatsapp" /></div><h3>Fast WhatsApp Order Desk</h3></div><p>Best for print documents, flyer briefs, or quick service inquiries.</p><a href="https://wa.me/260775948814?text=Hello%20ED%20MEDIA%20PRO%2C%20I%20would%20like%20to%20request%20a%20quote." target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-block">Chat on WhatsApp (+260 775 948 814)</a></div>
          <div className="contact-card"><div className="contact-card-head"><div className="icon-box"><i className="fas fa-envelope" /></div><h3>Official Email</h3></div><div className="contact-mono-value">edmediapro7@gmail.com</div><button type="button" onClick={copyEmail} className="btn btn-secondary btn-sm"><i className="fas fa-copy" /> Copy Email Address</button></div>
          <div className="contact-card"><div className="contact-card-head"><div className="icon-box"><i className="fas fa-map-marker-alt" /></div><h3>Service Coverage</h3></div><p className="mb-0"><strong>Mansa & Kabwe, Zambia</strong><br /><strong>Nationwide & International</strong></p></div>
        </div>
        <form className="contact-form" onSubmit={submit}>
          <h3>Request a Service Quote</h3>
          <div className="form-group"><label htmlFor="senderName">Your Name or Organization</label><input id="senderName" name="name" value={form.name} onChange={update} className="form-control" required /></div>
          <div className="form-group"><label htmlFor="senderEmail">Email Address or Phone / WhatsApp</label><input id="senderEmail" name="email" value={form.email} onChange={update} className="form-control" required /></div>
          <div className="form-group"><label htmlFor="senderSubject">Service Needed</label><select id="senderSubject" name="subject" value={form.subject} onChange={update} className="form-control"><option>Printing & Document Services</option><option>Graphic Design & Branding</option><option>Web, Mobile & Custom Software</option><option>General / Combined Package</option></select></div>
          <div className="form-group"><label htmlFor="senderMessage">Project Details, Quantities & Timeline</label><textarea id="senderMessage" name="message" value={form.message} onChange={update} className="form-control" rows="5" required /></div>
          <div className="form-actions-row"><button type="submit" className="btn btn-primary">Send via Email</button><button type="button" onClick={sendWhatsApp} className="btn btn-secondary">Send via WhatsApp</button></div>
          {feedback && <p className="form-feedback" role="status">{feedback}</p>}
        </form>
      </div></section>
    </AppLayout>
  );
}
