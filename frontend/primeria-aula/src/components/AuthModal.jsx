import React, { useState } from "react";
import { api } from "../api/client";

export function AuthModal({ open, onClose, onSuccess }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const userData =
        mode === "login"
          ? await api.login(username, password)
          : await api.register(username, password, email);
      onSuccess?.(userData);
      onClose?.();
    } catch (err) {
      setError(err?.message || "Não foi possível autenticar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="dj-modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <section className="dj-create-modal dj-auth-modal" role="dialog" aria-modal="true">
        <header className="dj-modal-header">
          <h2>{mode === "login" ? "Entrar no djogle" : "Criar conta no djogle"}</h2>
          <button type="button" className="dj-modal-close" onClick={onClose} aria-label="Fechar">
            <i className="bi bi-x-lg" />
          </button>
        </header>

        <form className="dj-edit-form" onSubmit={handleSubmit}>
          <div className="dj-auth-tabs">
            <button
              type="button"
              className={mode === "login" ? "active" : ""}
              onClick={() => { setMode("login"); setError(""); }}
            >
              Entrar
            </button>
            <button
              type="button"
              className={mode === "register" ? "active" : ""}
              onClick={() => { setMode("register"); setError(""); }}
            >
              Criar conta
            </button>
          </div>

          <label>
            Nome de usuário
            <input
              type="text"
              required
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ex: renato_dev"
            />
          </label>

          {mode === "register" && (
            <label>
              E-mail (opcional)
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@email.com"
              />
            </label>
          )}

          <label>
            Senha
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </label>

          {error && <p className="dj-form-error" role="alert">{error}</p>}

          <button type="submit" className="dj-share-button" disabled={loading}>
            {loading ? "Conectando..." : mode === "login" ? "Entrar agora" : "Criar minha conta"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default AuthModal;

