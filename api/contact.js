import nodemailer from 'nodemailer';

const KV_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const ADMIN_TOKEN = process.env.ADMIN_SECRET_TOKEN || '';
const INQUIRIES_KEY = 'edmediapro:inquiries:v1';
const SITE_KEY = 'edmediapro:site:v1';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isAuthorized(req) {
  if (!ADMIN_TOKEN) return false;
  const auth = req.headers.authorization || '';
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  return bearer && bearer === ADMIN_TOKEN;
}

async function kvCommand(args) {
  if (!KV_URL || !KV_TOKEN) return null;
  const res = await fetch(KV_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(args)
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data?.result ?? null;
}

async function readInquiries() {
  const raw = await kvCommand(['GET', INQUIRIES_KEY]);
  if (!raw) return [];
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeInquiries(list) {
  await kvCommand(['SET', INQUIRIES_KEY, JSON.stringify(list.slice(0, 200))]);
}

async function appendAudit(action, detail) {
  try {
    const raw = await kvCommand(['GET', SITE_KEY]);
    if (!raw) return;
    const site = typeof raw === 'string' ? JSON.parse(raw) : raw;
    const logs = Array.isArray(site.auditLogs) ? site.auditLogs : [];
    logs.unshift({
      id: `log-${Date.now()}`,
      action,
      detail,
      timestamp: new Date().toISOString()
    });
    site.auditLogs = logs.slice(0, 50);
    await kvCommand(['SET', SITE_KEY, JSON.stringify(site)]);
  } catch {
    // Non-blocking audit log
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method === 'GET') {
    if (!isAuthorized(req)) return res.status(401).json({ error: 'Unauthorized' });
    const inquiries = await readInquiries();
    return res.status(200).json({ inquiries });
  }

  if (req.method === 'PUT') {
    if (!isAuthorized(req)) return res.status(401).json({ error: 'Unauthorized' });
    const { id, status, replyMessage, replySubject } = req.body || {};
    if (!id) return res.status(400).json({ error: 'Inquiry ID is required.' });

    const list = await readInquiries();
    const target = list.find((item) => item.id === id);
    if (!target) return res.status(404).json({ error: 'Inquiry not found.' });

    // Direct in-app reply sent from /admin CMS
    if (replyMessage && String(replyMessage).trim()) {
      const contactStr = String(target.contact || '').trim();
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactStr);
      if (!isEmail) {
        return res.status(400).json({ error: 'Client provided a phone number rather than an email address. Use the WhatsApp button to reply.' });
      }

      const gmailUser = process.env.GMAIL_USER;
      const gmailPass = process.env.GMAIL_APP_PASSWORD;
      if (!gmailUser || !gmailPass) {
        return res.status(500).json({ error: 'GMAIL_USER or GMAIL_APP_PASSWORD is not configured on the server.' });
      }

      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: gmailUser, pass: gmailPass }
      });

      const finalSubject = String(replySubject || '').trim() || `Re: ${target.service} — ED MEDIA PRO Quote`;
      const cleanBody = String(replyMessage).trim();

      await transporter.sendMail({
        from: `"ED MEDIA PRO" <${gmailUser}>`,
        to: contactStr,
        replyTo: gmailUser,
        subject: finalSubject,
        text: `Hello ${target.name},\n\n${cleanBody}\n\nBest regards,\nED MEDIA PRO Team\nPhone / WhatsApp: +260 775 948 814\nhttps://edmediapro.vercel.app`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
            <div style="background:#0f2544;color:#ffffff;padding:16px 20px;">
              <h2 style="margin:0;font-size:18px;">ED MEDIA PRO — Quote &amp; Service Response</h2>
            </div>
            <div style="padding:20px;color:#1e242b;line-height:1.65;">
              <p style="margin:0 0 12px;">Hello <strong>${escapeHtml(target.name)}</strong>,</p>
              <div style="white-space:pre-wrap;margin-bottom:18px;">${escapeHtml(cleanBody)}</div>
              <div style="border-top:1px solid #e2e8f0;padding-top:12px;font-size:13px;color:#475569;">
                <strong>ED MEDIA PRO</strong> &bull; Printing, Design &amp; Software<br/>
                WhatsApp / Call: +260 775 948 814 &bull; Mansa, Kabwe &amp; Lusaka, Zambia
              </div>
            </div>
          </div>
        `
      });

      const nextReplies = Array.isArray(target.replies) ? target.replies : [];
      nextReplies.push({
        id: `rep-${Date.now()}`,
        subject: finalSubject,
        message: cleanBody,
        sentAt: new Date().toISOString()
      });

      const updated = list.map((item) =>
        item.id === id ? { ...item, status: 'quoted', replies: nextReplies, updatedAt: new Date().toISOString() } : item
      );
      await writeInquiries(updated);
      await appendAudit('Replied to Inquiry', `Sent quote email to ${target.name} (${contactStr})`);
      return res.status(200).json({ ok: true, inquiries: updated });
    }

    const updated = list.map((item) =>
      item.id === id ? { ...item, status: status || item.status, updatedAt: new Date().toISOString() } : item
    );
    await writeInquiries(updated);
    await appendAudit('Updated Inquiry', `${target.name} -> ${String(status || '').toUpperCase()}`);
    return res.status(200).json({ ok: true, inquiries: updated });
  }

  if (req.method === 'DELETE') {
    if (!isAuthorized(req)) return res.status(401).json({ error: 'Unauthorized' });
    const id = req.query?.id;
    const list = await readInquiries();
    const updated = list.filter((item) => item.id !== id);
    await writeInquiries(updated);
    return res.status(200).json({ ok: true, inquiries: updated });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const contact = String(body.contact || body.email || '').trim();
    const service = String(body.service || body.subject || 'General Inquiry').trim();
    const message = String(body.message || '').trim();

    if (!name || !contact || !message) {
      return res.status(400).json({ error: 'Name, contact details, and project message are required.' });
    }

    const existing = await readInquiries();
    const entry = {
      id: `inq-${Date.now()}`,
      name,
      contact,
      service,
      message,
      status: 'new',
      replies: [],
      createdAt: new Date().toISOString()
    };
    await writeInquiries([entry, ...existing]);

    const gmailUser = process.env.GMAIL_USER;
    const gmailPass = process.env.GMAIL_APP_PASSWORD;
    if (gmailUser && gmailPass) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: gmailUser, pass: gmailPass }
      });
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
      await transporter.sendMail({
        from: `"ED MEDIA PRO Website" <${gmailUser}>`,
        to: gmailUser,
        replyTo: isEmail ? contact : undefined,
        subject: `[Quote Request] ${service} — ${name}`,
        text: `New quote request from ED MEDIA PRO website:\n\nClient: ${name}\nContact: ${contact}\nService: ${service}\n\nDetails:\n${message}`
      }).catch(() => {});
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Contact endpoint error:', err);
    return res.status(500).json({ error: 'Could not submit inquiry right now. Please try WhatsApp (+260 775 948 814).' });
  }
}