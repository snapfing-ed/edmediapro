// api/contact.js
import nodemailer from 'nodemailer';

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_SUBMISSIONS_PER_WINDOW = 5;
const rateBuckets = new Map();

function applyCors(req, res) {
  const origin = req.headers.origin || '';
  const allowedOrigin = process.env.ALLOWED_ORIGIN || '';
  const isLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  const isVercelPreview = /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin);

  if (origin && (origin === allowedOrigin || isLocal || isVercelPreview)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  } else if (allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (entry.count >= MAX_SUBMISSIONS_PER_WINDOW) return true;
  entry.count += 1;
  return false;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default async function handler(req, res) {
  applyCors(req, res);

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const clientIp = forwarded || req.socket?.remoteAddress || 'unknown';
  if (isRateLimited(clientIp)) {
    return res.status(429).json({ error: 'Too many submissions. Please wait a few minutes and try again.' });
  }

  const gmailUser = process.env.GMAIL_USER || 'edmediapro07@gmail.com';
  const gmailPass = process.env.GMAIL_APP_PASSWORD;

  if (!gmailPass) {
    return res.status(500).json({ error: 'GMAIL_APP_PASSWORD is not configured on the server.' });
  }

  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const contact = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
    const service = typeof body.subject === 'string' ? body.subject.trim().slice(0, 120) : 'General Inquiry';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 3000) : '';

    if (!name || !contact || !message) {
      return res.status(400).json({ error: 'Name, contact details, and project message are required.' });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailPass
      }
    });

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);

    await transporter.sendMail({
      from: `"ED MEDIA PRO Website" <${gmailUser}>`,
      to: gmailUser,
      replyTo: isEmail ? contact : undefined,
      subject: `[Quote Request] ${service} â€” ${name}`,
      text: [
        `New quote request from ED MEDIA PRO website:`,
        ``,
        `Client / Organization: ${name}`,
        `Contact (Email / Phone): ${contact}`,
        `Service Requested: ${service}`,
        ``,
        `Project Details:`,
        message
      ].join('\n'),
      html: `
        <div style="font-family:sans-serif;max-width:600px;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
          <div style="background:#0f2544;color:#ffffff;padding:16px 20px;">
            <h2 style="margin:0;font-size:18px;">New Quote Request â€” ED MEDIA PRO</h2>
          </div>
          <div style="padding:20px;color:#1e242b;line-height:1.6;">
            <p style="margin:0 0 8px;"><strong>Client / Organization:</strong> ${escapeHtml(name)}</p>
            <p style="margin:0 0 8px;"><strong>Contact (Email / Phone):</strong> ${escapeHtml(contact)}</p>
            <p style="margin:0 0 16px;"><strong>Service Requested:</strong> ${escapeHtml(service)}</p>
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px;white-space:pre-wrap;">${escapeHtml(message)}</div>
          </div>
        </div>
      `
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Contact SMTP error:', err);
    return res.status(500).json({ error: 'SMTP error (' + (err.code || 'UNKNOWN') + '): ' + (err.responseCode || err.message) });
  }
}