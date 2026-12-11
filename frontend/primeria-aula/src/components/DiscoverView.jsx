import React, { useEffect, useState } from "react";
import { api } from "../api/client";

const TRENDING_TAGS = ["djogle", "musica", "arte", "tecnologia", "vibes", "reels", "fotografia"];

export function DiscoverView({
  initialQuery = "",
  onFollow,
  onOpenProfile,
  onSelectPost,
}) {
  const [query, setQuery] = useState(initialQuery);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const data = await api.discover(query);
        if (active) {
          setUsers(data.users || []);
          setPosts(data.posts || []);
        }
      } catch {
        // Silencioso se offline
      } finally {
        if (active) setLoading(false);
      }
    }, 220);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query]);

  return (
    <div className="page-container dj-discover-page">
      <div className="dj-search-bar glass-panel">
        <i className="bi bi-search" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar criadores, #hashtags ou publicações..."
          aria-label="Pesquisar no djogle"
        />
        {query && (
          <button type="button" className="dj-clear-search" onClick={() => setQuery("")}>
            <i className="bi bi-x-circle-fill" />
          </button>
        )}
      </div>

      <div className="dj-trending-tags">
        {TRENDING_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            className={`dj-tag-chip ${query.toLowerCase() === tag ? "active" : ""}`}
            onClick={() => setQuery(query.toLowerCase() === tag ? "" : tag)}
          >
            #{tag}
          </button>
        ))}
      </div>

      {users.length > 0 && (
        <section className="dj-discover-section">
          <h3 className="dj-section-title">Criadores em destaque</h3>
          <div className="dj-users-grid">
            {users.map((u) => (
              <div key={u.id} className="dj-user-card glass-panel">
                <button
                  type="button"
                  className="dj-user-card-link"
                  onClick={() => onOpenProfile?.(u.username)}
                >
                  {u.avatarUrl ? (
                    <img src={u.avatarUrl} alt={u.username} />
                  ) : (
                    <div className="dj-avatar-fallback lg">
                      {(u.username || "?").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <strong>@{u.username}</strong>
                  <span>{u.followersCount} seguidores</span>
                </button>
                <button
                  type="button"
                  className={`dj-follow-pill ${u.isFollowing ? "following" : ""}`}
                  onClick={async () => {
                    await onFollow?.(u.id);
                    setUsers((prev) =>
                      prev.map((item) =>
                        item.id === u.id
                          ? {
                              ...item,
                              isFollowing: !item.isFollowing,
                              followersCount: item.followersCount + (item.isFollowing ? -1 : 1),
                            }
                          : item
                      )
                    );
                  }}
                >
                  {u.isFollowing ? "Seguindo" : "Seguir"}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="dj-discover-section">
        <h3 className="dj-section-title">Explorar publicações</h3>
        {loading ? (
          <div className="dj-loading-grid">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="dj-skeleton-tile" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="dj-empty-state glass-panel">
            <i className="bi bi-compass" />
            <p>Nenhum resultado encontrado para "{query}".</p>
          </div>
        ) : (
          <div className="dj-explore-grid">
            {posts.map((post) => (
              <button
                key={post.id}
                type="button"
                className="dj-explore-tile"
                onClick={() => onSelectPost?.(post)}
              >
                {post.imageUrl ? (
                  <img src={post.imageUrl} alt={post.content || "Post"} loading="lazy" />
                ) : post.videoUrl ? (
                  <video src={post.videoUrl} muted playsInline />
                ) : (
                  <div className="dj-explore-text-tile">
                    <i className={`bi ${post.audioUrl ? "bi-music-note-beamed" : "bi-quote"}`} />
                    <p>{post.content || "Áudio"}</p>
                  </div>
                )}

                {post.videoUrl && (
                  <span className="dj-tile-badge"><i className="bi bi-play-fill" /></span>
                )}
                {post.audioUrl && (
                  <span className="dj-tile-badge"><i className="bi bi-music-note-beamed" /></span>
                )}

                <div className="dj-explore-overlay">
                  <span><i className="bi bi-heart-fill" /> {post.likesCount}</span>
                  <span><i className="bi bi-chat-fill" /> {post.commentsCount}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default DiscoverView;

