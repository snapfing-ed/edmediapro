// api/projects.js
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { randomUUID } from 'node:crypto';
import { projects as staticProjects } from '../src/data/projects.js';

const STORAGE_KEY = 'edmedia_portfolio_projects';
const TMP_FILE = path.join(os.tmpdir(), 'edmedia-projects.json');
const ICONS = {
  fullstack: 'fas fa-code',
  desktop: 'fas fa-desktop',
  design: 'fas fa-palette'
};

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

async function readStoredState() {
  if (hasPersistentStorage()) {
    const base = process.env.KV_REST_API_URL.replace(/\/$/, '');
    const response = await fetch(`${base}/get/${encodeURIComponent(STORAGE_KEY)}`, {
      headers: { Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}` }
    });
    if (!response.ok) throw new Error('Project storage could not be read.');
    const data = await response.json();
    if (data?.result == null || data.result === '') return normalizeState(null);
    let value = data.result;
    if (typeof value === 'string') {
      try {
        value = JSON.parse(value);
      } catch {
        return normalizeState(null);
      }
      if (typeof value === 'string') value = JSON.parse(value);
    }
    return normalizeState(value);
  }

  try {
    return normalizeState(JSON.parse(await fs.readFile(TMP_FILE, 'utf8')));
  } catch {
    return normalizeState(null);
  }
}

async function writeStoredState(state) {
  if (hasPersistentStorage()) {
    const base = process.env.KV_REST_API_URL.replace(/\/$/, '');
    const response = await fetch(`${base}/set/${encodeURIComponent(STORAGE_KEY)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(JSON.stringify(state))
    });
    if (!response.ok) throw new Error('Project storage could not be updated.');
    return;
  }

  await fs.writeFile(TMP_FILE, JSON.stringify(state, null, 2), 'utf8');
}

function mergeProjects(state) {
  const records = new Map(state.records.filter((item) => item?.id).map((item) => [item.id, item]));
  const deleted = new Set(state.deletedIds);
  const baseIds = new Set(staticProjects.map((project) => project.id));
  const base = staticProjects
    .filter((project) => !deleted.has(project.id))
    .map((project) => ({ ...project, ...(records.get(project.id) || {}) }));
  const added = state.records.filter((project) => project?.id && !baseIds.has(project.id) && !deleted.has(project.id));
  return [...added, ...base];
}

function isAuthorized(req) {
  const expected = process.env.ADMIN_SECRET_TOKEN;
  if (!expected) return false;

  const authHeader = req.headers.authorization || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const customHeader = String(req.headers['x-admin-token'] || '').trim();
  return bearer === expected || customHeader === expected;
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

function hasCredentials(req) {
  return Boolean(req.headers.authorization || req.headers['x-admin-token']);
}

function requirePersistentStorage(res) {
  if (hasPersistentStorage()) return false;
  res.status(503).json({
    error: 'Persistent project storage is not configured. Connect a Redis REST store and set KV_REST_API_URL and KV_REST_API_TOKEN in Vercel.'
  });
  return true;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Token');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    if (hasCredentials(req) && !isAuthorized(req)) {
      return res.status(401).json({ error: 'Invalid admin token.' });
    }
    try {
      const state = await readStoredState();
      return res.status(200).json({
        projects: mergeProjects(state),
        authenticated: hasCredentials(req) && isAuthorized(req),
        persistentStorage: hasPersistentStorage()
      });
    } catch (error) {
      console.error('Projects GET error:', error);
      return res.status(500).json({ error: 'Failed to load projects.' });
    }
  }

  if (!isAuthorized(req)) return res.status(401).json({ error: 'Invalid or missing ADMIN_SECRET_TOKEN.' });
  if (requirePersistentStorage(res)) return;

  if (req.method === 'POST' || req.method === 'PUT') {
    try {
      const body = req.body || {};
      const id = String(body.id || '').trim() || `cms-${randomUUID()}`;
      const title = String(body.title || '').trim().slice(0, 120);
      const category = ['fullstack', 'desktop', 'design'].includes(body.category) ? body.category : 'fullstack';
      const tag = String(body.tag || '').trim().slice(0, 80) || 'Software Project';
      const description = String(body.description || '').trim().slice(0, 2000);
      const image = safeAsset(body.image);
      const tech = (Array.isArray(body.tech) ? body.tech : String(body.tech || '').split(','))
        .map((item) => String(item).trim().slice(0, 50))
        .filter(Boolean)
        .slice(0, 12);
      const gallery = Array.isArray(body.gallery)
        ? body.gallery.slice(0, 12).map((item) => ({
            src: safeAsset(item?.src),
            title: String(item?.title || title).trim().slice(0, 120)
          })).filter((item) => item.src)
        : [];

      if (!title || !description) {
        return res.status(400).json({ error: 'Title and description are required.' });
      }
      if (body.image && !image) return res.status(400).json({ error: 'Use an HTTPS image URL or an asset path under src/assets/.' });
      if (Array.isArray(body.gallery) && body.gallery.length !== gallery.length) {
        return res.status(400).json({ error: 'Gallery entries must use HTTPS image URLs or asset paths under src/assets/.' });
      }

      const icon = ICONS[category];
      const project = {
        id,
        title,
        category,
        tag,
        icon,
        image,
        gallery: gallery.length ? gallery : null,
        description,
        tech,
        links: {
          live: safeWebUrl(body.liveUrl),
          repo: safeWebUrl(body.repoUrl),
          caseStudy: safeWebUrl(body.caseStudyUrl)
        },
        updatedAt: new Date().toISOString()
      };

      if (body.liveUrl && !project.links.live || body.repoUrl && !project.links.repo || body.caseStudyUrl && !project.links.caseStudy) {
        return res.status(400).json({ error: 'Project links must be valid HTTP or HTTPS URLs.' });
      }

      const state = await readStoredState();
      const isUpdate = Boolean(String(body.id || '').trim());
      state.records = [project, ...state.records.filter((item) => item?.id !== id)];
      state.deletedIds = state.deletedIds.filter((deletedId) => deletedId !== id);
      await writeStoredState(state);
      return res.status(isUpdate ? 200 : 201).json({ project, projects: mergeProjects(state) });
    } catch (error) {
      console.error('Projects save error:', error);
      return res.status(500).json({ error: 'Failed to save project.' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const id = String(req.query?.id || req.body?.id || '').trim();
      if (!id) return res.status(400).json({ error: 'Project id is required.' });
      const state = await readStoredState();
      state.records = state.records.filter((project) => project?.id !== id);
      if (staticProjects.some((project) => project.id === id)) {
        state.deletedIds = [...new Set([...state.deletedIds, id])];
      }
      await writeStoredState(state);
      return res.status(200).json({ projects: mergeProjects(state) });
    } catch (error) {
      console.error('Projects DELETE error:', error);
      return res.status(500).json({ error: 'Failed to delete project.' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}
