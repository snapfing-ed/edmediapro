import { useState } from 'react';
import '../../styles/admin.css';

export default function Admin() {
  const [token, setToken] = useState('');
  const [activeToken, setActiveToken] = useState('');
  const [projects, setProjects] = useState([]);
  const [message, setMessage] = useState('');

  const request = async (path, options = {}) => {
    const headers = new Headers(options.headers || {});
    if (activeToken) headers.set('Authorization', `Bearer ${activeToken}`);
    if (options.body) headers.set('Content-Type', 'application/json');
    const response = await fetch(path, { ...options, headers });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
  };

  const connect = async (event) => {
    event.preventDefault();
    setActiveToken(token);
    try {
      const data = await request('/api/projects');
      if (!data.authenticated) throw new Error('Invalid admin token.');
      setProjects(data.projects || []);
      setToken('');
      setMessage('Connected.');
    } catch (error) {
      setActiveToken('');
      setMessage(error.message);
    }
  };

  return (
    <>
      <header className="admin-topbar"><a className="admin-brand" href="/"><img src="/src/assets/logo.png" alt="" className="brand-logo-img" width="34" height="34" /><span>Content Manager</span></a><a className="site-link" href="/">View website</a></header>
      <main className="admin-main">
        <section className="intro"><p className="eyebrow">ED MEDIA PRO · CONTENT MANAGEMENT</p><h1>Manage your projects</h1><p className="intro-copy">Add new work, update project details, or remove projects from the public portfolio.</p></section>
        {!activeToken ? (
          <section className="panel login-panel"><form onSubmit={connect} className="login-form"><label htmlFor="adminToken">Admin token</label><div className="login-controls"><input id="adminToken" type="password" value={token} onChange={(event) => setToken(event.target.value)} required /><button className="button button-primary" type="submit">Connect</button></div></form>{message && <p className="hint">{message}</p>}</section>
        ) : (
          <section className="panel"><div className="panel-heading"><div><p className="eyebrow">PORTFOLIO CONTENT</p><h2>Projects ({projects.length})</h2></div><button className="button button-quiet" type="button" onClick={() => setActiveToken('')}>Sign out</button></div><div className="project-list">{projects.map((project) => <article className="project-item" key={project.id}><h3>{project.title}</h3><p>{project.description}</p></article>)}</div></section>
        )}
      </main>
    </>
  );
}
