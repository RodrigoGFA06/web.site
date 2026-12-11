import React, { useEffect, useState } from "react";
import { api } from "../api/client";
import { formatRelativeTime } from "./PostCard";

export function ActivitiesView({ currentUser, onOpenAuth, onOpenProfile }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser?.isAuthenticated) {
      setLoading(false);
      return;
    }
    api
      .activities()
      .then((data) => setActivities(data.activities || []))
      .finally(() => setLoading(false));
  }, [currentUser?.isAuthenticated]);

  if (!currentUser?.isAuthenticated) {
    return (
      <div className="page-container">
        <div className="dj-empty-state glass-panel">
          <i className="bi bi-heart" />
          <h2>Atividades e notificações</h2>
          <p>Entre na sua conta para acompanhar curtidas, comentários e novos seguidores.</p>
          <button type="button" className="dj-primary-btn" onClick={onOpenAuth}>
            Entrar ou criar conta
          </button>
        </div>
      </div>
    );
  }

  const iconFor = (type) => {
    if (type === "like") return "bi-heart-fill text-pink";
    if (type === "comment") return "bi-chat-dots-fill text-blue";
    return "bi-person-plus-fill text-green";
  };

  return (
    <div className="page-container dj-activities-page">
      <h2 className="dj-page-heading">Atividades recentes</h2>

      {loading ? (
        <div className="dj-empty-state glass-panel">
          <p>Carregando notificações...</p>
        </div>
      ) : activities.length === 0 ? (
        <div className="dj-empty-state glass-panel">
          <i className="bi bi-bell" />
          <h3>Tudo tranquilo por aqui</h3>
          <p>Quando alguém curtir, comentar ou seguir você, aparecerá aqui.</p>
        </div>
      ) : (
        <div className="dj-activities-list glass-panel">
          {activities.map((item) => (
            <div key={item.id} className="dj-activity-row">
              <button
                type="button"
                className="dj-activity-avatar"
                onClick={() => onOpenProfile?.(item.username)}
              >
                {item.avatarUrl ? (
                  <img src={item.avatarUrl} alt={item.username} />
                ) : (
                  <div className="dj-avatar-fallback sm">
                    {item.username.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="dj-activity-badge">
                  <i className={`bi ${iconFor(item.type)}`} />
                </span>
              </button>

              <div className="dj-activity-text">
                <button type="button" onClick={() => onOpenProfile?.(item.username)}>
                  @{item.username}
                </button>{" "}
                <span>{item.text}</span>
                <small>{formatRelativeTime(item.createdAt)}</small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ActivitiesView;

