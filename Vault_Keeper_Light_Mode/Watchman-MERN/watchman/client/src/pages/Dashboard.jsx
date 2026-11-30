import React, { useEffect, useState, useMemo } from "react";
import {
  Search, Plus, LogOut, Eye, EyeOff, Copy, Pencil, Trash2,
  ShieldCheck, RefreshCw, X, Check,
} from "lucide-react";
import { api } from "../api";

const blank = { source: "", username: "", password: "" };
const DEMO_SOURCES = ["GitHub", "Gmail", "LinkedIn", "Spotify", "College Portal"];

export default function Dashboard({ token, onLogout, displayName = "" }) {
  const [records, setRecords] = useState([]);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [visible, setVisible] = useState({});
  const [revealed, setRevealed] = useState({});
  const [copied, setCopied] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [demoEnabled, setDemoEnabled] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);

  const load = async () => {
    try {
      const data = await api.list(token);
      setRecords(data);
      setDemoEnabled(data.some((record) => DEMO_SOURCES.includes(record.source)));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return records.filter((r) =>
      r.source.toLowerCase().includes(q) || r.username.toLowerCase().includes(q)
    );
  }, [records, query]);

  const openAdd = () => {
    setEditing(null);
    setForm(blank);
    setShowModal(true);
    setError("");
  };

  const openEdit = async (record) => {
    try {
      const data = await api.reveal(token, record.id);
      setEditing(record.id);
      setForm({ source: record.source, username: record.username, password: data.password });
      setShowModal(true);
      setError("");
    } catch (err) { setError(err.message); }
  };

  const save = async (event) => {
    event.preventDefault();
    setError("");
    try {
      if (editing) {
        await api.update(token, editing, form);
        setMessage("Credential updated.");
      } else {
        await api.add(token, form);
        setMessage("Credential added.");
      }
      setShowModal(false);
      setForm(blank);
      await load();
    } catch (err) { setError(err.message); }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this credential permanently?")) return;
    try {
      await api.remove(token, id);
      setMessage("Credential deleted.");
      await load();
    } catch (err) { setError(err.message); }
  };

  const reveal = async (id) => {
    try {
      if (visible[id]) {
        setVisible((v) => ({ ...v, [id]: false }));
        return;
      }
      const data = await api.reveal(token, id);
      setRevealed((v) => ({ ...v, [id]: data.password }));
      setVisible((v) => ({ ...v, [id]: true }));
    } catch (err) { setError(err.message); }
  };

  const copy = async (id) => {
    try {
      const password = revealed[id] || (await api.reveal(token, id)).password;
      await navigator.clipboard.writeText(password);
      setCopied(id);
      setTimeout(() => setCopied(null), 1500);
    } catch (err) { setError(err.message); }
  };

  const toggleDemo = async () => {
    setError("");
    setMessage("");
    setDemoBusy(true);
    try {
      if (!demoEnabled) {
        await api.seed(token);
        setMessage("Five demo credentials are ready.");
      } else {
        const demoRecords = records.filter((record) => DEMO_SOURCES.includes(record.source));
        for (const record of demoRecords) await api.remove(token, record.id);
        setMessage("Demo credentials removed. Your other credentials are untouched.");
      }
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setDemoBusy(false);
    }
  };

  const greetingName = (displayName || "").trim().split(/\s+/)[0] || "there";

  return (
    <main className="dashboard-shell">
      <nav className="topbar">
        <div className="wordmark">
          <div className="mini-mark"><ShieldCheck size={17} /></div>
          <div><strong>VAULT KEEPER</strong><span>Your credentials. Under watch.</span></div>
        </div>
        <button className="ghost-button" onClick={onLogout}><LogOut size={16} /> Lock vault</button>
      </nav>

      <section className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">PRIVATE VAULT</p>
            <h2>Hey, {greetingName}.</h2>
            <p className="muted">Everything important, kept in one place.</p>
          </div>
          <button className="primary-button compact" onClick={openAdd}><Plus size={17} /> Add credential</button>
        </header>

        <div className="toolbar">
          <div className="search">
            <Search size={17} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your vault..." />
          </div>
          <button className="secondary-button" onClick={toggleDemo} disabled={demoBusy}>
            <RefreshCw size={16} />
            {demoBusy ? "Please wait..." : demoEnabled ? "Disable demo" : "Load demo data"}
          </button>
        </div>

        {message && <div className="notice success"><Check size={16} /> {message}<button onClick={() => setMessage("")}><X size={15} /></button></div>}
        {error && <div className="notice error">{error}<button onClick={() => setError("")}><X size={15} /></button></div>}

        <div className="vault-meta">
          <span>{filtered.length} credential{filtered.length === 1 ? "" : "s"}</span>
          <span>Encrypted at rest</span>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <ShieldCheck size={34} />
            <h3>Your vault is quiet.</h3>
            <p>Add a credential or load the demo records to get started.</p>
            <button className="secondary-button" onClick={openAdd}><Plus size={16} /> Add first credential</button>
          </div>
        ) : (
          <div className="credential-grid">
            {filtered.map((record) => (
              <article className="credential-card" key={record.id}>
                <div className="card-top">
                  <div className="site-icon">{record.source.charAt(0).toUpperCase()}</div>
                  <div className="site-info"><h3>{record.source}</h3><p>{record.username}</p></div>
                  <button className="more-button" onClick={() => openEdit(record)}><Pencil size={16} /></button>
                </div>
                <div className="password-line">
                  <code>{visible[record.id] ? revealed[record.id] : "••••••••••••"}</code>
                  <div className="card-actions">
                    <button onClick={() => reveal(record.id)} title="Show / hide">{visible[record.id] ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                    <button onClick={() => copy(record.id)} title="Copy password">{copied === record.id ? <Check size={17} /> : <Copy size={17} />}</button>
                  </div>
                </div>
                <div className="card-footer">
                  <span>Encrypted</span>
                  <button className="delete-button" onClick={() => remove(record.id)}><Trash2 size={15} /> Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {showModal && (
        <div className="modal-backdrop" onMouseDown={() => setShowModal(false)}>
          <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div><p className="eyebrow">{editing ? "UPDATE" : "NEW"} CREDENTIAL</p><h3>{editing ? "Edit credential" : "Add credential"}</h3></div>
              <button className="icon-button" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={save}>
              <label>Source / website<input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="e.g. GitHub" required /></label>
              <label>Username / email<input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="e.g. swastik@example.com" required /></label>
              <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Enter password" required /></label>
              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="primary-button" type="submit">{editing ? "Save changes" : "Add credential"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
