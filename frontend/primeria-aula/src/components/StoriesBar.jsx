import React, { useEffect, useState } from "react";

function Avatar({ user, size = "md" }) {
  if (user?.avatarUrl) {
    return <img className={`dj-story-avatar ${size}`} src={user.avatarUrl} alt={user.username} />;
  }
  const initial = (user?.username || "?").charAt(0).toUpperCase();
  return (
    <div className={`dj-story-avatar dj-avatar-fallback ${size}`} aria-hidden="true">
      {initial}
    </div>
  );
}

export function StoriesBar({ stories = [], currentUser, onCreatePost, onOpenProfile }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (activeIndex === null) return undefined;
    setProgress(0);
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (activeIndex < stories.length - 1) {
            setActiveIndex((i) => i + 1);
            return 0;
          }
          setActiveIndex(null);
          return 0;
        }
        return prev + 2;
      });
    }, 90);
    return () => window.clearInterval(interval);
  }, [activeIndex, stories.length]);

  const activeStory = activeIndex !== null ? stories[activeIndex] : null;

  return (
    <>
      <section className="dj-stories-bar glass-panel" aria-label="Stories">
        {currentUser?.isAuthenticated && (
          <button type="button" className="dj-story-item dj-story-add" onClick={onCreatePost}>
            <div className="dj-story-ring add">
              <Avatar user={currentUser} />
              <span className="dj-story-plus"><i className="bi bi-plus" /></span>
            </div>
            <span>Seu story</span>
          </button>
        )}

        {stories.map((story, idx) => (
          <button
            key={story.id}
            type="button"
            className="dj-story-item"
            onClick={() => setActiveIndex(idx)}
          >
            <div className="dj-story-ring">
              <Avatar user={story} />
            </div>
            <span>@{story.username}</span>
          </button>
        ))}
      </section>

      {activeStory && (
        <div className="dj-story-viewer-backdrop" onClick={() => setActiveIndex(null)}>
          <div className="dj-story-viewer" onClick={(e) => e.stopPropagation()}>
            <div className="dj-story-progress-track">
              <div className="dj-story-progress-fill" style={{ width: `${progress}%` }} />
            </div>

            <header className="dj-story-viewer-header">
              <button
                type="button"
                className="dj-story-viewer-user"
                onClick={() => {
                  setActiveIndex(null);
                  onOpenProfile?.(activeStory.username);
                }}
              >
                <Avatar user={activeStory} size="sm" />
                <div>
                  <strong>@{activeStory.username}</strong>
                  <small>{activeStory.location || "Em destaque no djogle"}</small>
                </div>
              </button>
              <button type="button" className="dj-modal-close" onClick={() => setActiveIndex(null)}>
                <i className="bi bi-x-lg" />
              </button>
            </header>

            <div className="dj-story-viewer-body">
              {activeStory.coverUrl || activeStory.avatarUrl ? (
                <img
                  src={activeStory.coverUrl || activeStory.avatarUrl}
                  alt={activeStory.username}
                />
              ) : (
                <div className="dj-story-placeholder">
                  <span>@{(activeStory.username || "").toUpperCase()}</span>
                  <p>{activeStory.bio || "Criando momentos incríveis no djogle."}</p>
                </div>
              )}
            </div>

            <div className="dj-story-nav">
              <button
                type="button"
                aria-label="Story anterior"
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              />
              <button
                type="button"
                aria-label="Próximo story"
                onClick={() =>
                  activeIndex < stories.length - 1
                    ? setActiveIndex((i) => i + 1)
                    : setActiveIndex(null)
                }
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default StoriesBar;

