import React, { useEffect, useRef, useState } from "react";

function ReelSlide({
  post,
  muted,
  onToggleMute,
  onLike,
  onFollow,
  onShare,
  onSave,
  isSaved,
  onComment,
  onOpenProfile,
}) {
  const videoRef = useRef(null);
  const slideRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [heartBurst, setHeartBurst] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    const el = slideRef.current;
    const vid = videoRef.current;
    if (!el || !vid) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
            vid.play().catch(() => {});
            setPaused(false);
          } else {
            vid.pause();
          }
        });
      },
      { threshold: [0.65] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setPaused(false);
    } else {
      vid.pause();
      setPaused(true);
    }
  };

  const handleDoubleClick = () => {
    setHeartBurst(true);
    window.setTimeout(() => setHeartBurst(false), 750);
    if (!post.likedByMe) onLike?.(post.id);
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await onComment?.(post.id, commentText.trim());
    setCommentText("");
  };

  return (
    <div ref={slideRef} className="dj-reel-slide" onDoubleClick={handleDoubleClick}>
      {post.videoUrl ? (
        <video
          ref={videoRef}
          src={post.videoUrl}
          loop
          playsInline
          muted={muted}
          onClick={togglePlay}
          onTimeUpdate={(e) => {
            const { currentTime, duration } = e.currentTarget;
            if (duration) setProgress((currentTime / duration) * 100);
          }}
        />
      ) : (
        <img src={post.imageUrl} alt={post.content} />
      )}

      {paused && (
        <div className="dj-reel-pause-indicator" onClick={togglePlay}>
          <i className="bi bi-play-fill" />
        </div>
      )}

      {heartBurst && (
        <div className="dj-heart-burst" aria-hidden="true">
          <i className="bi bi-heart-fill" />
        </div>
      )}

      <div className="dj-reel-gradient" />

      <div className="dj-reel-info">
        <div className="dj-reel-author-row">
          <button
            type="button"
            className="dj-reel-author"
            onClick={() => onOpenProfile?.(post.author?.username)}
          >
            {post.author?.avatarUrl ? (
              <img src={post.author.avatarUrl} alt="" />
            ) : (
              <span className="dj-avatar-fallback">
                {(post.author?.username || "?").charAt(0).toUpperCase()}
              </span>
            )}
            <strong>@{post.author?.username}</strong>
          </button>
          <button
            type="button"
            className={`dj-follow-pill ${post.author?.isFollowing ? "following" : ""}`}
            onClick={() => onFollow?.(post.author?.id)}
          >
            {post.author?.isFollowing ? "Seguindo" : "Seguir"}
          </button>
        </div>

        {post.content && <p className="dj-reel-caption">{post.content}</p>}

        <div className="dj-reel-audio-tag">
          <i className="bi bi-music-note-beamed" />
          <span>Som original — @{post.author?.username}</span>
        </div>
      </div>

      <div className="dj-reel-actions">
        <button
          type="button"
          className={`dj-reel-action-btn ${post.likedByMe ? "liked" : ""}`}
          onClick={() => onLike?.(post.id)}
        >
          <i className={`bi ${post.likedByMe ? "bi-heart-fill" : "bi-heart"}`} />
          <span>{post.likesCount || 0}</span>
        </button>

        <button
          type="button"
          className="dj-reel-action-btn"
          onClick={() => setCommentOpen((o) => !o)}
        >
          <i className="bi bi-chat-dots-fill" />
          <span>{post.commentsCount || 0}</span>
        </button>

        <button
          type="button"
          className={`dj-reel-action-btn ${isSaved ? "saved" : ""}`}
          onClick={() => onSave?.(post.id)}
        >
          <i className={`bi ${isSaved ? "bi-bookmark-fill" : "bi-bookmark"}`} />
          <span>Salvar</span>
        </button>

        <button type="button" className="dj-reel-action-btn" onClick={() => onShare?.(post)}>
          <i className="bi bi-share-fill" />
          <span>Enviar</span>
        </button>

        <button type="button" className="dj-reel-action-btn" onClick={onToggleMute}>
          <i className={`bi ${muted ? "bi-volume-mute-fill" : "bi-volume-up-fill"}`} />
        </button>

        <div className="dj-reel-disc" aria-hidden="true">
          <i className="bi bi-disc-fill" />
        </div>
      </div>

      <div className="dj-reel-progress">
        <div className="dj-reel-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {commentOpen && (
        <div className="dj-reel-comments-drawer" onClick={(e) => e.stopPropagation()}>
          <header>
            <strong>{post.commentsCount || 0} comentários</strong>
            <button type="button" onClick={() => setCommentOpen(false)}>
              <i className="bi bi-x-lg" />
            </button>
          </header>
          <div className="dj-reel-comments-list">
            {(post.comments || []).length === 0 ? (
              <p className="dj-empty-mini">Seja o primeiro a comentar!</p>
            ) : (
              post.comments.map((c) => (
                <div key={c.id} className="dj-comment-line">
                  <strong>@{c.author?.username}</strong> <span>{c.content}</span>
                </div>
              ))
            )}
          </div>
          <form onSubmit={submitComment}>
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Comente neste Reel..."
            />
            <button type="submit" disabled={!commentText.trim()}>
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export function ReelsView({
  posts = [],
  savedIds = new Set(),
  onLike,
  onFollow,
  onShare,
  onSave,
  onComment,
  onOpenProfile,
  onCreatePost,
}) {
  const [muted, setMuted] = useState(true);
  const reelPosts = posts.filter((p) => p.videoUrl || p.imageUrl);

  if (reelPosts.length === 0) {
    return (
      <div className="dj-empty-state glass-panel">
        <i className="bi bi-film" />
        <h2>Nenhum Reel ainda</h2>
        <p>Publique um vídeo vertical ou foto para estrear o feed de Reels estilo TikTok.</p>
        <button type="button" className="dj-primary-btn" onClick={onCreatePost}>
          <i className="bi bi-plus-lg" /> Criar meu primeiro Reel
        </button>
      </div>
    );
  }

  return (
    <section className="dj-reels-container" aria-label="Reels verticais">
      {reelPosts.map((post) => (
        <ReelSlide
          key={post.id}
          post={post}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onLike={onLike}
          onFollow={onFollow}
          onShare={onShare}
          onSave={onSave}
          isSaved={savedIds.has(post.id)}
          onComment={onComment}
          onOpenProfile={onOpenProfile}
        />
      ))}
    </section>
  );
}

export default ReelsView;

