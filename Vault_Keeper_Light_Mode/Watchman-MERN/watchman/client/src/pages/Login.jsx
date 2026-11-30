import React, { useState } from "react";
import { ShieldCheck, Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";
import { api } from "../api";

export default function Login({ configured, onAuthenticated, onConfigured }) {
  const [username, setUsername] = useState("");
  const [masterPassword, setMasterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!configured && !username.trim()) return setError("Choose a username for your vault.");
    if (masterPassword.length < 8) return setError("Use at least 8 characters for your master password.");
    if (!configured && masterPassword !== confirmPassword) return setError("The master passwords do not match.");

    try {
      setBusy(true);
      const data = configured
        ? await api.unlock(masterPassword)
        : await api.setup(username.trim(), masterPassword, confirmPassword);
      if (!configured) onConfigured();
      onAuthenticated(data.token, data.username || username.trim());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="brand-mark"><ShieldCheck size={22} /></div>
        <p className="eyebrow">SECURE CREDENTIAL MANAGER</p>
        <h1>VAULT KEEPER</h1>
        <p className="tagline">Your credentials. Under watch.</p>
        <div className="divider" />
        <form onSubmit={submit}>
          {!configured && (
            <label>
              Username
              <div className="input-wrap">
                <UserRound size={17} />
                <input autoFocus type="text" value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choose a display name" maxLength={40}
                  autoComplete="nickname" required />
              </div>
            </label>
          )}
          <label>
            Master password
            <div className="input-wrap">
              <LockKeyhole size={17} />
              <input autoFocus={configured} type={show ? "text" : "password"}
                value={masterPassword} onChange={(e) => setMasterPassword(e.target.value)}
                placeholder="Enter your master password"
                autoComplete={configured ? "current-password" : "new-password"} required />
              <button type="button" className="icon-button" onClick={() => setShow(!show)}
                aria-label="Toggle password visibility">
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>
          {!configured && (
            <label>
              Confirm master password
              <div className="input-wrap">
                <LockKeyhole size={17} />
                <input type={show ? "text" : "password"} value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your master password" autoComplete="new-password" required />
              </div>
            </label>
          )}
          {!configured && <p className="hint">Minimum 8 characters. Your username is saved with your vault; your master password is never stored in plain text.</p>}
          {error && <div className="error">{error}</div>}
          <button className="primary-button" disabled={busy}>
            {busy ? "SECURING..." : configured ? "UNLOCK VAULT" : "CREATE VAULT"}
          </button>
        </form>
        <footer className="auth-footer"><span>VAULT KEEPER</span><span>Protected locally</span></footer>
      </section>
    </main>
  );
}
