// api/contact.js
import nodemailer from 'nodemailer';
import { randomUUID } from 'node:crypto';

const SITE_KEY = 'edmedia_site_config';
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS_PER_WINDOW = 5;
const rateBuckets = new Map();

function hasPersistentStorage() {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

function isAuthorized(req) {
  const expected = process.env.ADMIN_SECRET_TOKEN;
  if (!expected) return false;
  const authHeader = req.headers.authorization || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const customHeader = String(req.headers['x-admin-token'] || '').trim();
  return bearer === expected || customHeader === expected;
}

async function readSiteConfig() {
  if (!hasPersistentStorage()) return {};
  const base = process.env.KV_REST_API_URL.replace(/\/$/, '');
  const response = await fetch(`${base}/get/${encodeURIComponent(SITE_KEY)}`, {
    headers: { Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}` }
  });
  if (!response.ok) return {};
  const data = await response.json();
  if (!data?.result) return {};
  let parsed = data.result;
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
      if (typeof parsed === 'string') parsed = JSON.parse(parsed);
    } catch {
      return {};
    }
  }
  return parsed && typeof parsed === 'object' ? parsed : {};
}

async function writeSiteConfig(config) {
  if (!hasPersistentStorage()) return;
  const base = process.env.KV_REST_API_URL.replace(/\/$/, '');
  const response = await fetch(`${base}/set/${encodeURIComponent(SITE_KEY)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(JSON.stringify(config))
  });
  if (!response.ok) throw new Error('Failed to update inquiry store.');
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
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Token');

  if (req.method === 'OPTIONS') return res.status(200).end();

  // Admin: List inquiries
  if (req.method === 'GET') {
    if (!isAuthorized(req)) {
      return res.status(401).json({ error: 'Invalid or missing ADMIN_SECRET_TOKEN.' });
    }
    try {
      const config = await readSiteConfig();
      const inquiries = Array.isArray(config.inquiries) ? config.inquiries : [];
      return res.status(200).json({ inquiries });
    } catch (error) {
      console.error('Inquiries GET error:', error);
      return res.status(500).json({ error: 'Failed to load customer inquiries.' });
    }
  }

  // Admin: Update inquiry status or internal note
  if (req.method === 'PUT') {
    if (!isAuthorized(req)) {
      return res.status(401).json({ error: 'Invalid or missing ADMIN_SECRET_TOKEN.' });
    }
    try {
      const body = req.body || {};
      const id = String(body.id || '').trim();
      if (!id) return res.status(400).json({ error: 'Inquiry id is required.' });

      const allowedStatuses = ['new', 'quoted', 'completed', 'archived'];
      const config = await readSiteConfig();
      const inquiries = Array.isArray(config.inquiries) ? config.inquiries : [];
      const logs = Array.isArray(config.auditLogs) ? config.auditLogs : [];

      let updatedItem = null;
      const nextInquiries = inquiries.map((inq) => {
        if (inq.id !== id) return inq;
        updatedItem = {
          ...inq,
          status: allowedStatuses.includes(body.status) ? body.status : inq.status,
          adminNote: typeof body.adminNote === 'string' ? body.adminNote.trim().slice(0, 500) : inq.adminNote || '',
          updatedAt: new Date().toISOString()
        };
        return updatedItem;
      });

      if (!updatedItem) return res.status(404).json({ error: 'Inquiry not found.' });

      await writeSiteConfig({
        ...config,
        inquiries: nextInquiries,
        auditLogs: [
          {
            id: randomUUID(),
            action: 'Updated Inquiry',
            detail: `${updatedItem.name} → ${updatedItem.status.toUpperCase()}`,
            timestamp: new Date().toISOString()
          },
          ...logs
        ].slice(0, 30)
      });

      return res.status(200).json({ inquiry: updatedItem, inquiries: nextInquiries });
    } catch (error) {
      console.error('Inquiry PUT error:', error);
      return res.status(500).json({ error: 'Failed to update inquiry.' });
    }
  }

  // Admin: Delete inquiry
  if (req.method === 'DELETE') {
    if (!isAuthorized(req)) {
      return res.status(401).json({ error: 'Invalid or missing ADMIN_SECRET_TOKEN.' });
    }
    try {
      const id = String(req.query?.id || req.body?.id || '').trim();
      if (!id) return res.status(400).json({ error: 'Inquiry id is required.' });

      const config = await readSiteConfig();
      const inquiries = Array.isArray(config.inquiries) ? config.inquiries : [];
      const nextInquiries = inquiries.filter((inq) => inq.id !== id);
      await writeSiteConfig({ ...config, inquiries: nextInquiries });

      return res.status(200).json({ inquiries: nextInquiries });
    } catch (error) {
      console.error('Inquiry DELETE error:', error);
      return res.status(500).json({ error: 'Failed to delete inquiry.' });
    }
  }

  // Public: Submit new quote request
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const clientIp = forwarded || req.socket?.remoteAddress || 'unknown';
  if (isRateLimited(clientIp)) {
    return res.status(429).json({ error: 'Too many submissions. Please wait a few minutes and try again.' });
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

    // 1. Save inquiry to Redis Inbox first so no lead is lost
    let savedToInbox = false;
    if (hasPersistentStorage()) {
      try {
        const config = await readSiteConfig();
        const existing = Array.isArray(config.inquiries) ? config.inquiries : [];
        const newInquiry = {
          id: `inq-${randomUUID()}`,
          name,
          contact,
          service,
          message,
          status: 'new',
          adminNote: '',
          createdAt: new Date().toISOString()
        };
        await writeSiteConfig({
          ...config,
          inquiries: [newInquiry, ...existing].slice(0, 100)
        });
        savedToInbox = true;
      } catch (storeErr) {
        console.error('Inquiry Redis save error:', storeErr);
      }
    }

    // 2. Forward email notification via Gmail SMTP if configured
    const gmailUser = process.env.GMAIL_USER || 'edmediapro7@gmail.com';
    const gmailPass = process.env.GMAIL_APP_PASSWORD;

    if (gmailPass) {
      try {
        const transporter = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 465,
          secure: true,
          auth: { user: gmailUser, pass: gmailPass }
        });

        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);

        await transporter.sendMail({
          from: `"ED MEDIA PRO Website" <${gmailUser}>`,
          to: gmailUser,
          replyTo: isEmail ? contact : undefined,
          subject: `[Quote Request] ${service} — ${name}`,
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
                <h2 style="margin:0;font-size:18px;">New Quote Request — ED MEDIA PRO</h2>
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
      } catch (smtpErr) {
        console.error('Contact SMTP warning:', smtpErr);
        if (!savedToInbox) {
          return res.status(500).json({
            error: 'Could not send email right now. Please message us on WhatsApp (+260 775 948 814).'
          });
        }
      }
    } else if (!savedToInbox) {
      return res.status(500).json({ error: 'Contact delivery is not configured on the server.' });
    }

    return res.status(200).json({ ok: true, savedToInbox });
  } catch (err) {
    console.error('Contact handler error:', err);
    return res.status(500).json({ error: 'Could not submit request right now. Please try WhatsApp (+260 775 948 814).' });
  }
}