// api/projects.js
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

const STORAGE_KEY = 'edmedia_portfolio_projects';
const TMP_FILE = path.join(os.tmpdir(), 'edmedia-projects.json');

async function readStoredProjects() {
  const kvUrl = process.env.KV_REST_API_URL;
  const kvToken = process.env.KV_REST_API_TOKEN;

  if (kvUrl && kvToken) {
    const res = await fetch(`${kvUrl}/get/${STORAGE_KEY}`, {
      headers: { Authorization: `Bearer ${kvToken}` }
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!data?.result) return [];
    return typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
  }

  try {
    const raw = await fs.readFile(TMP_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeStoredProjects(items) {
  const kvUrl = process.env.KV_REST_API_URL;
  const kvToken = process.env.KV_REST_API_TOKEN;

  if (kvUrl && kvToken) {
    const res = await fetch(`${kvUrl}/set/${STORAGE_KEY}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kvToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(JSON.stringify(items))
    });
    if (!res.ok) {
      throw new Error('Failed to persist project to KV store.');
    }
    return;
  }

  await fs.writeFile(TMP_FILE, JSON.stringify(items, null, 2), 'utf8');
}

function isAuthorized(req) {
  const expected = process.env.ADMIN_SECRET_TOKEN;
  if (!expected) return false;

  const authHeader = req.headers['authorization'] || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const customHeader = String(req.headers['x-admin-token'] || '').trim();

  return bearer === expected || customHeader === expected;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Token');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Public read endpoint for portfolio frontend
  if (req.method === 'GET') {
    const projects = await readStoredProjects();
    return res.status(200).json({ projects });
  }

  // Protected write/delete endpoints for admin.html
  if (!isAuthorized(req)) {
    return res.status(401).json({ error: 'Unauthorized: Invalid or missing ADMIN_SECRET_TOKEN.' });
  }

  if (req.method === 'POST') {
    try {
      const body = req.body || {};
      const title = String(body.title || '').trim();
      const category = ['fullstack', 'desktop', 'design'].includes(body.category)
        ? body.category
        : 'design';
      const tag = String(body.tag || (category === 'design' ? 'ED MEDIA PRO' : 'Software Project')).trim();
      const description = String(body.description || '').trim();
      const image = body.image ? String(body.image).trim() : null;
      const liveUrl = body.liveUrl ? String(body.liveUrl).trim() : null;
      const repoUrl = body.repoUrl ? String(body.repoUrl).trim() : null;

      if (!title || !description) {
        return res.status(400).json({ error: 'Title and description are required.' });
      }

      const tech = Array.isArray(body.tech)
        ? body.tech.map((t) => String(t).trim()).filter(Boolean)
        : String(body.tech || '')
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);

      const iconMap = {
        fullstack: 'fas fa-code',
        desktop: 'fas fa-desktop',
        design: 'fas fa-palette'
      };

      const newProject = {
        id: `cms-${Date.now()}`,
        title,
        category,
        tag,
        icon: iconMap[category],
        image,
        gallery:
          category === 'design' && image
            ? [{ src: image, title }]
            : null,
        description,
        tech: tech.length ? tech : category === 'design' ? ['ED MEDIA PRO', 'Visual Design'] : ['Full-Stack'],
        links: {
          live: liveUrl,
          repo: repoUrl,
          caseStudy: null
        },
        createdAt: new Date().toISOString()
      };

      const existing = await readStoredProjects();
      const updated = [newProject, ...existing];
      await writeStoredProjects(updated);

      return res.status(201).json({ project: newProject, projects: updated });
    } catch (err) {
      console.error('Projects POST error:', err);
      return res.status(500).json({ error: 'Failed to save project.' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const id = String(req.query?.id || req.body?.id || '').trim();
      if (!id) {
        return res.status(400).json({ error: 'Project id is required.' });
      }
      const existing = await readStoredProjects();
      const updated = existing.filter((p) => p.id !== id);
      await writeStoredProjects(updated);
      return res.status(200).json({ projects: updated });
    } catch (err) {
      console.error('Projects DELETE error:', err);
      return res.status(500).json({ error: 'Failed to delete project.' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}
