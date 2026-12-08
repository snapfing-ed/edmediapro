// api/projects.js
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { randomUUID } from 'node:crypto';
import { projects as staticProjects } from '../src/data/projects.js';

const STORAGE_KEY = 'edmedia_portfolio_projects';
const SITE_KEY = 'edmedia_site_config';
const TMP_FILE = path.join(os.tmpdir(), 'edmedia-projects.json');

const CATEGORY_MAP = {
  printing: { label: 'Printing & Document Services', icon: 'fas fa-print', defaultTag: 'Print & Docs' },
  design: { label: 'Graphic Design & Branding', icon: 'fas fa-palette', defaultTag: 'ED MEDIA PRO' },
  software: { label: 'Web & Software Solutions', icon: 'fas fa-laptop-code', defaultTag: 'Software Solution' },
  business: { label: 'Business & Admin Services', icon: 'fas fa-briefcase', defaultTag: 'Business Solution' },
  fullstack: { label: 'Web & Software Solutions', icon: 'fas fa-code', defaultTag: 'Full-Stack Web App' },
  desktop: { label: 'Web & Software Solutions', icon: 'fas fa-desktop', defaultTag: 'Desktop Application' }
};

function normalizeCategory(raw) {
  const val = String(raw || '').trim().toLowerCase();
  if (val === 'fullstack' || val === 'desktop') return 'software';
  return CATEGORY_MAP[val] ? val : 'design';
}

function hasPersistentStorage() {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

function normalizeState(value) {
  if (Array.isArray(value)) return { records: value, deletedIds: [] };
  if (!value || typeof value !== 'object') return { records: [], deletedIds: [] };
  return {
    records: Array.isArray(value.records) ? value.records : [],
    deletedIds: Array.isArray(value.deletedIds) ? value.deletedIds.map(String) : []
  };
}

async function kvGet(key) {
  const base = process.env.KV_REST_API_URL.replace(/\/$/, '');
  const response = await fetch(`${base}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}` }
  });
  if (!response.ok) throw new Error('Storage read failed.');
  const data = await response.json();
  if (data?.result == null || data.result === '') return null;
  let value = data.result;
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
      if (typeof value === 'string') value = JSON.parse(value);
    } catch {
      return null;
    }
  }
  return value;
}

async function kvSet(key, value) {
  const base = process.env.KV_REST_API_URL.replace(/\/$/, '');
  const response = await fetch(`${base}/set/${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(JSON.stringify(value))
  });
  if (!response.ok) throw new Error('Storage update failed.');
}

async function appendAuditLog(action, detail) {
  if (!hasPersistentStorage()) return;
  try {
    const current = (await kvGet(SITE_KEY)) || {};
    const logs = Array.isArray(current.auditLogs) ? current.auditLogs : [];
    const entry = {
      id: randomUUID(),
      action,
      detail,
      timestamp: new Date().toISOString()
    };
    await kvSet(SITE_KEY, {
      ...current,
      auditLogs: [entry, ...logs].slice(0, 30)
    });
  } catch {
    // Non-blocking audit log
  }
}

async function readStoredState() {
  if (hasPersistentStorage()) {
    return normalizeState(await kvGet(STORAGE_KEY));
  }
  try {
    return normalizeState(JSON.parse(await fs.readFile(TMP_FILE, 'utf8')));
  } catch {
    return normalizeState(null);
  }
}

async function writeStoredState(state) {
  if (hasPersistentStorage()) {
    await kvSet(STORAGE_KEY, state);
    return;
  }
  await fs.writeFile(TMP_FILE, JSON.stringify(state, null, 2), 'utf8');
}

function enrichProject(item, index = 0) {
  const category = normalizeCategory(item.category);
  return {
    status: 'published',
    featured: false,
    sortOrder: index + 1,
    client: '',
    completionDate: '',
    summary: '',
    showRepoPublic: false,
    ...item,
    category,
    icon: item.icon || CATEGORY_MAP[category].icon
  };
}

function mergeProjects(state, includeDrafts = false) {
  const records = new Map(state.records.filter((item) => item?.id).map((item) => [item.id, item]));
  const deleted = new Set(state.deletedIds);
  const baseIds = new Set(staticProjects.map((project) => project.id));

  const base = staticProjects
    .filter((project) => !deleted.has(project.id))
    .map((project, idx) => enrichProject({ ...project, ...(records.get(project.id) || {}) }, idx + 10));

  const added = state.records
    .filter((project) => project?.id && !baseIds.has(project.id) && !deleted.has(project.id))
    .map((project, idx) => enrichProject(project, idx));

  const merged = [...added, ...base]
    .filter((item) => includeDrafts || item.status !== 'draft')
    .sort((a, b) => {
      if (Boolean(b.featured) !== Boolean(a.featured)) return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      return (Number(a.sortOrder) || 99) - (Number(b.sortOrder) || 99);
    });

  return merged;
}

function isAuthorized(req) {
  const expected = process.env.ADMIN_SECRET_TOKEN;
  if (!expected) return false;
  const authHeader = req.headers.authorization || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const customHeader = String(req.headers['x-admin-token'] || '').trim();
  return bearer === expected || customHeader === expected;
}

function hasCredentials(req) {
  return Boolean(req.headers.authorization || req.headers['x-admin-token']);
}

function safeAsset(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  if (/^src\/assets\/[a-zA-Z0-9_./-]+$/.test(raw) && !raw.includes('..')) return raw;
  try {
    const url = new URL(raw);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function safeWebUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function sanitizeGallery(rawGallery) {
  if (!Array.isArray(rawGallery)) return [];
  return rawGallery
    .map((item, idx) => {
      const src = String(item?.src || '').trim();
      const title = String(item?.title || `Gallery Image ${idx + 1}`).trim().slice(0, 100);
      const validSrc =
        /^https?:\/\//i.test(src) ||
        /^src\/assets\/[a-zA-Z0-9_./-]+$/.test(src) ||
        /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(src);
      return validSrc && !src.includes('..') ? { src, title } : null;
    })
    .filter(Boolean)
    .slice(0, 12);
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Token');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    const authed = hasCredentials(req) && isAuthorized(req);
    if (hasCredentials(req) && !authed) {
      return res.status(401).json({ error: 'Invalid admin token.' });
    }
    try {
      const state = await readStoredState();
      return res.status(200).json({
        projects: mergeProjects(state, authed),
        authenticated: authed,
        persistentStorage: hasPersistentStorage()
      });
    } catch (error) {
      console.error('Projects GET error:', error);
      return res.status(500).json({ error: 'Failed to load projects.' });
    }
  }

  if (!isAuthorized(req)) return res.status(401).json({ error: 'Invalid or missing ADMIN_SECRET_TOKEN.' });
  if (!hasPersistentStorage()) {
    return res.status(503).json({
      error: 'Persistent storage is not configured. Set KV_REST_API_URL and KV_REST_API_TOKEN in Vercel.'
    });
  }

  if (req.method === 'POST' || req.method === 'PUT') {
    try {
      const body = req.body || {};
      const id = String(body.id || '').trim() || `cms-${randomUUID()}`;
      const title = String(body.title || '').trim().slice(0, 140);
      const category = normalizeCategory(body.category);
      const tag = String(body.tag || '').trim().slice(0, 80) || CATEGORY_MAP[category].defaultTag;
      const summary = String(body.summary || '').trim().slice(0, 280);
      const description = String(body.description || '').trim().slice(0, 2500);
      const client = String(body.client || '').trim().slice(0, 120);
      const completionDate = String(body.completionDate || '').trim().slice(0, 40);
      const status = body.status === 'draft' ? 'draft' : 'published';
      const featured = Boolean(body.featured);
      const showRepoPublic = Boolean(body.showRepoPublic);
      const sortOrder = Math.max(1, Math.min(999, Number(body.sortOrder) || 10));
      const image = safeAsset(body.image);

      const tech = (Array.isArray(body.tech) ? body.tech : String(body.tech || '').split(','))
        .map((item) => String(item).trim().slice(0, 50))
        .filter(Boolean)
        .slice(0, 12);

      const gallery = Array.isArray(body.gallery)
        ? body.gallery
            .slice(0, 12)
            .map((item) => ({
              src: safeAsset(item?.src),
              title: String(item?.title || title).trim().slice(0, 120)
            }))
            .filter((item) => item.src)
        : [];

      if (!title || !description) {
        return res.status(400).json({ error: 'Title and full description are required.' });
      }
      if (body.image && !image) {
        return res.status(400).json({ error: 'Cover image must be a valid HTTPS URL.' });
      }

      const live = safeWebUrl(body.liveUrl);
      const repo = safeWebUrl(body.repoUrl);
      const caseStudy = safeWebUrl(body.caseStudyUrl);
      if ((body.liveUrl && !live) || (body.repoUrl && !repo) || (body.caseStudyUrl && !caseStudy)) {
        return res.status(400).json({ error: 'Links must be valid HTTP or HTTPS URLs.' });
      }

      const project = {
        id,
        title,
        category,
        tag,
        icon: CATEGORY_MAP[category].icon,
        image,
        gallery: gallery.length ? gallery : null,
        summary,
        description,
        client,
        completionDate,
        tech,
        featured,
        sortOrder,
        status,
        showRepoPublic,
        links: { live, repo, caseStudy },
        updatedAt: new Date().toISOString()
      };

      const state = await readStoredState();
      const isUpdate = Boolean(String(body.id || '').trim());
      state.records = [project, ...state.records.filter((item) => item?.id !== id)];
      state.deletedIds = state.deletedIds.filter((deletedId) => deletedId !== id);
      await writeStoredState(state);
      await appendAuditLog(
        isUpdate ? 'Updated Work' : 'Published Work',
        `${title} (${CATEGORY_MAP[category].label}  —  ${status})`
      );

      return res.status(isUpdate ? 200 : 201).json({
        project,
        projects: mergeProjects(state, true)
      });
    } catch (error) {
      console.error('Projects save error:', error);
      return res.status(500).json({ error: 'Failed to save portfolio entry.' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const id = String(req.query?.id || req.body?.id || '').trim();
      if (!id) return res.status(400).json({ error: 'Project id is required.' });
      const state = await readStoredState();
      const target =
        state.records.find((p) => p?.id === id) || staticProjects.find((p) => p.id === id);
      state.records = state.records.filter((project) => project?.id !== id);
      if (staticProjects.some((project) => project.id === id)) {
        state.deletedIds = [...new Set([...state.deletedIds, id])];
      }
      await writeStoredState(state);
      await appendAuditLog('Removed Work', target?.title || id);
      return res.status(200).json({ projects: mergeProjects(state, true) });
    } catch (error) {
      console.error('Projects DELETE error:', error);
      return res.status(500).json({ error: 'Failed to delete entry.' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}