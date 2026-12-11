import React, { useRef, useState } from "react";

export function formatRelativeTime(iso) {
  if (!iso) return "";
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `${min}m`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  return new Date(iso).toLocaleDateString("pt-BR");
}

function renderCaptionWithHashtags(text, onTagClick) {
  if (!text) return null;
  const parts = text.split(/(#[a-zA-Z0-9_À-ú]+)/g);
  return parts.map((part, idx) =>
    part.startsWith("#") ? (
      <button
        key={idx}
        type="button"
        className="dj-hashtag-link"
        onClick={() => onTagClick?.(part.slice(1))}
      >
        {part}
      </button>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export function PostCard({
  post,
  currentUser,
  isSaved = false,
  onLike,
  onComment,
  onFollow,
  onSave,
  onShare,
  onOpenProfile,
  onTagClick,
}) {
  const [commentText, setCommentText] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const [muted, setMuted] = useState(true);
  const [submittingComment, setSubmittingComment] = useState(false);
  const videoRef = useRef(null);

  const handleDoubleTap = () => {
    setHeartBurst(true);
    window.setTimeout(() => setHeartBurst(false), 750);
    if (!post.likedByMe) {
      onLike?.(post.id);
    }
  };

  const toggleVideoPlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) vid.play().catch(() => {});
    else vid.pause();
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    setSubmittingComment(true);
    try {
      await onComment?.(post.id, trimmed);
      setCommentText("");
      setShowComments(true);
    } finally {
      setSubmittingComment(false);
    }
  };

  const isOwnPost = currentUser?.id && currentUser.id === post.author?.id;

  return (
    <article className="dj-post-card glass-panel">
      <header className="dj-post-header">
        <button
          type="button"
          className="dj-post-author"
          onClick={() => onOpenProfile?.(post.author?.username)}
        >
          {post.author?.avatarUrl ? (
            <img className="dj-post-avatar" src={post.author.avatarUrl} alt={post.author.username} />
          ) : (
            <div className="dj-post-avatar dj-avatar-fallback">
              {(post.author?.username || "?").charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <strong>@{post.author?.username}</strong>
            <span>{formatRelativeTime(post.createdAt)}</span>
          </div>
        </button>

        {!isOwnPost && (
          <button
            type="button"
            className={`dj-follow-pill ${post.author?.isFollowing ? "following" : ""}`}
            onClick={() => onFollow?.(post.author?.id)}
          >
            {post.author?.isFollowing ? "Seguindo" : "Seguir"}
          </button>
        )}
      </header>

      {(post.imageUrl || post.videoUrl || post.audioUrl) && (
        <div className="dj-post-media" onDoubleClick={handleDoubleTap}>
          {post.imageUrl && <img src={post.imageUrl} alt={post.content || "Publicação"} loading="lazy" />}

          {post.videoUrl && (
            <div className="dj-video-wrap">
              <video
                ref={videoRef}
                src={post.videoUrl}
                playsInline
                loop
                muted={muted}
                controls={false}
                onClick={toggleVideoPlay}
              />
              <button
                type="button"
                className="dj-mute-btn"
                aria-label={muted ? "Ativar som" : "Silenciar"}
                onClick={(e) => {
                  e.stopPropagation();
                  setMuted((m) => !m);
                }}
              >
                <i className={`bi ${muted ? "bi-volume-mute-fill" : "bi-volume-up-fill"}`} />
              </button>
            </div>
          )}

          {post.audioUrl && (
            <div className="dj-audio-card">
              <div className="dj-audio-waves" aria-hidden="true">
                <span /><span /><span /><span /><span />
              </div>
              <audio src={post.audioUrl} controls />
            </div>
          )}

          {heartBurst && (
            <div className="dj-heart-burst" aria-hidden="true">
              <i className="bi bi-heart-fill" />
            </div>
          )}
        </div>
      )}

      <div className="dj-post-actions">
        <div className="dj-post-actions-left">
          <button
            type="button"
            className={`dj-action-btn ${post.likedByMe ? "liked" : ""}`}
            onClick={() => onLike?.(post.id)}
            aria-label="Curtir"
          >
            <i className={`bi ${post.likedByMe ? "bi-heart-fill" : "bi-heart"}`} />
            <span>{post.likesCount || 0}</span>
          </button>

          <button
            type="button"
            className="dj-action-btn"
            onClick={() => setShowComments((s) => !s)}
            aria-label="Comentar"
          >
            <i className="bi bi-chat" />
            <span>{post.commentsCount || 0}</span>
          </button>

          <button
            type="button"
            className="dj-action-btn"
            onClick={() => onShare?.(post)}
            aria-label="Compartilhar"
          >
            <i className="bi bi-send" />
          </button>
        </div>

        <button
          type="button"
          className={`dj-action-btn ${isSaved ? "saved" : ""}`}
          onClick={() => onSave?.(post.id)}
          aria-label="Salvar publicação"
        >
          <i className={`bi ${isSaved ? "bi-bookmark-fill" : "bi-bookmark"}`} />
        </button>
      </div>

      {post.content && (
        <div className="dj-post-caption">
          <button
            type="button"
            className="dj-caption-author"
            onClick={() => onOpenProfile?.(post.author?.username)}
          >
            @{post.author?.username}
          </button>{" "}
          <span>{renderCaptionWithHashtags(post.content, onTagClick)}</span>
        </div>
      )}

      {(post.comments?.length > 0 || showComments) && (
        <div className="dj-post-comments">
          {!showComments && post.comments.length > 2 && (
            <button
              type="button"
              className="dj-view-all-comments"
              onClick={() => setShowComments(true)}
            >
              Ver todos os {post.comments.length} comentários
            </button>
          )}

          {(showComments ? post.comments : post.comments.slice(-2)).map((comment) => (
            <div key={comment.id} className="dj-comment-line">
              <button
                type="button"
                className="dj-caption-author"
                onClick={() => onOpenProfile?.(comment.author?.username)}
              >
                @{comment.author?.username}
              </button>{" "}
              <span>{comment.content}</span>
            </div>
          ))}
        </div>
      )}

      <form className="dj-comment-form" onSubmit={handleCommentSubmit}>
        <input
          type="text"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Adicione um comentário..."
          aria-label="Escrever comentário"
        />
        <button type="submit" disabled={submittingComment || !commentText.trim()}>
          Publicar
        </button>
      </form>
    </article>
  );
}

export default PostCard;

