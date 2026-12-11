import React, { useEffect, useRef, useState } from "react";
import { api } from "../api/client";

const QUICK_REACTIONS = ["🔥", "❤️", "😂", "👏", "✨"];

export function MessagesView({ currentUser, onOpenAuth }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const listEndRef = useRef(null);

  const loadChat = async (userId) => {
    try {
      const data = await api.messages(userId);
      setUsers(data.users || []);
      setSelectedUser(data.selectedUser || null);
      setMessages(data.messages || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!currentUser?.isAuthenticated) {
      setLoading(false);
      return;
    }
    loadChat();
  }, [currentUser?.isAuthenticated]);

  useEffect(() => {
    if (!currentUser?.isAuthenticated || !selectedUser?.id) return undefined;
    const interval = window.setInterval(() => {
      loadChat(selectedUser.id);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [currentUser?.isAuthenticated, selectedUser?.id]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  if (!currentUser?.isAuthenticated) {
    return (
      <div className="page-container">
        <div className="dj-empty-state glass-panel">
          <i className="bi bi-chat-dots" />
          <h2>Suas mensagens diretas</h2>
          <p>Entre na sua conta para conversar em tempo real com outros criadores do djogle.</p>
          <button type="button" className="dj-primary-btn" onClick={onOpenAuth}>
            Entrar ou criar conta
          </button>
        </div>
      </div>
    );
  }

  const send = async (content) => {
    const trimmed = content.trim();
    if (!trimmed || !selectedUser) return;
    setText("");
    const res = await api.sendMessage(selectedUser.id, trimmed);
    if (res?.message) {
      setMessages((prev) => [...prev, res.message]);
    }
  };

  const filteredUsers = users.filter((u) =>
    u.username.toLowerCase().includes(filter.trim().toLowerCase())
  );

  return (
    <div className="page-container dj-messages-page">
      <div className="dj-chat-shell glass-panel">
        <aside className="dj-chat-sidebar">
          <div className="dj-chat-sidebar-head">
            <h2>@{currentUser.username}</h2>
            <div className="dj-chat-search">
              <i className="bi bi-search" />
              <input
                type="search"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Buscar conversa..."
              />
            </div>
          </div>

          <div className="dj-chat-users">
            {filteredUsers.map((u) => (
              <button
                key={u.id}
                type="button"
                className={`dj-chat-user-row ${selectedUser?.id === u.id ? "active" : ""}`}
                onClick={() => loadChat(u.id)}
              >
                {u.avatarUrl ? (
                  <img src={u.avatarUrl} alt={u.username} />
                ) : (
                  <div className="dj-avatar-fallback sm">
                    {u.username.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <strong>@{u.username}</strong>
                  <small>{u.bio || "Disponível no djogle"}</small>
                </div>
              </button>
            ))}
            {!loading && filteredUsers.length === 0 && (
              <p className="dj-empty-mini">Nenhum usuário encontrado.</p>
            )}
          </div>
        </aside>

        <section className="dj-chat-main">
          {selectedUser ? (
            <>
              <header className="dj-chat-header">
                {selectedUser.avatarUrl ? (
                  <img src={selectedUser.avatarUrl} alt={selectedUser.username} />
                ) : (
                  <div className="dj-avatar-fallback sm">
                    {selectedUser.username.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <strong>@{selectedUser.username}</strong>
                  <span><i className="bi bi-circle-fill dj-online-dot" /> Ativo agora</span>
                </div>
              </header>

              <div className="dj-chat-messages">
                {messages.length === 0 ? (
                  <div className="dj-chat-empty">
                    <i className="bi bi-send" />
                    <p>Mande a primeira mensagem para @{selectedUser.username}</p>
                  </div>
                ) : (
                  messages.map((m) => (
                    <div key={m.id} className={`dj-msg-bubble ${m.isMine ? "mine" : "theirs"}`}>
                      <p>{m.content}</p>
                    </div>
                  ))
                )}
                <div ref={listEndRef} />
              </div>

              <div className="dj-chat-quick-bar">
                {QUICK_REACTIONS.map((emoji) => (
                  <button key={emoji} type="button" onClick={() => send(emoji)}>
                    {emoji}
                  </button>
                ))}
              </div>

              <form
                className="dj-chat-input-bar"
                onSubmit={(e) => {
                  e.preventDefault();
                  send(text);
                }}
              >
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={`Mensagem para @${selectedUser.username}...`}
                />
                <button type="submit" disabled={!text.trim()}>
                  <i className="bi bi-send-fill" />
                </button>
              </form>
            </>
          ) : (
            <div className="dj-chat-empty">
              <i className="bi bi-chat-square-heart" />
              <p>Selecione uma conversa para começar.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default MessagesView;

