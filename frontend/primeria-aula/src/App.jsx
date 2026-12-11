import React, { useCallback, useEffect, useState } from "react";
import {
  ActivitiesView,
  AppLayout,
  AuthModal,
  DiscoverView,
  MessagesView,
  PostCard,
  ProfileView,
  ReelsView,
  StoriesBar,
} from "./components";
import { api } from "./api/client";

function App() {
  const [user, setUser] = useState({ isAuthenticated: false });
  const [activePage, setActivePage] = useState("home");
  const [feedTab, setFeedTab] = useState("for-you");
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [profileUsername, setProfileUsername] = useState("");
  const [discoverQuery, setDiscoverQuery] = useState("");
  const [selectedPost, setSelectedPost] = useState(null);
  const [toast, setToast] = useState("");
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = localStorage.getItem("djogle_saved_posts");
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  });

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.clearTimeout(window.__djToastTimer);
    window.__djToastTimer = window.setTimeout(() => setToast(""), 2800);
  }, []);

  const loadMe = useCallback(async () => {
    try {
      const me = await api.me();
      setUser(me);
    } catch {
      setUser({ isAuthenticated: false });
    }
  }, []);

  const loadFeed = useCallback(async (tab = feedTab) => {
    setLoadingFeed(true);
    try {
      const data = await api.feed(tab);
      setPosts(data.posts || []);
      setStories(data.stories || []);
      setSuggestedUsers(data.suggestedUsers || []);
    } catch {
      // Mantém estado atual se offline
    } finally {
      setLoadingFeed(false);
    }
  }, [feedTab]);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  useEffect(() => {
    if (activePage === "home" || activePage === "reels") {
      loadFeed(activePage === "reels" ? "reels" : feedTab);
    }
  }, [activePage, feedTab, user?.isAuthenticated, loadFeed]);

  const requireAuth = () => {
    if (!user?.isAuthenticated) {
      setAuthOpen(true);
      showToast("Entre ou crie uma conta para interagir!");
      return false;
    }
    return true;
  };

  const handleCreatePost = async (formData) => {
    const res = await api.createPost(formData);
    if (res?.post) {
      setPosts((prev) => [res.post, ...prev]);
      showToast("Publicação compartilhada!");
    }
  };

  const handleLike = async (postId) => {
    if (!requireAuth()) return;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likesCount: p.likesCount + (p.likedByMe ? -1 : 1),
            }
          : p
      )
    );
    try {
      const res = await api.toggleLike(postId);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, likedByMe: res.liked, likesCount: res.likesCount }
            : p
        )
      );
      if (selectedPost?.id === postId) {
        setSelectedPost((p) => p && { ...p, likedByMe: res.liked, likesCount: res.likesCount });
      }
    } catch {
      loadFeed();
    }
  };

  const handleComment = async (postId, content) => {
    if (!requireAuth()) return;
    const res = await api.commentPost(postId, content);
    if (res?.comment) {
      const updateList = (p) =>
        p.id === postId
          ? {
              ...p,
              commentsCount: res.commentsCount,
              comments: [...(p.comments || []), res.comment],
            }
          : p;
      setPosts((prev) => prev.map(updateList));
      if (selectedPost?.id === postId) setSelectedPost((p) => (p ? updateList(p) : p));
    }
  };

  const handleFollow = async (targetUserId) => {
    if (!requireAuth() || !targetUserId) return;
    const res = await api.toggleFollow(targetUserId);
    setPosts((prev) =>
      prev.map((p) =>
        p.author?.id === targetUserId
          ? { ...p, author: { ...p.author, isFollowing: res.following } }
          : p
      )
    );
    setSuggestedUsers((prev) =>
      prev.map((u) => (u.id === targetUserId ? { ...u, isFollowing: res.following } : u))
    );
    showToast(res.following ? "Agora você está seguindo!" : "Você deixou de seguir.");
  };

  const handleSave = (postId) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(postId)) {
        next.delete(postId);
        showToast("Removido dos salvos.");
      } else {
        next.add(postId);
        showToast("Publicação salva!");
      }
      localStorage.setItem("djogle_saved_posts", JSON.stringify([...next]));
      return next;
    });
  };

  const handleShare = async (post) => {
    const shareUrl = `${window.location.origin}/?post=${post.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Link copiado para a área de transferência!");
    } catch {
      showToast("Pronto para compartilhar!");
    }
  };

  const openProfile = (username = "") => {
    setProfileUsername(username);
    setActivePage("profile");
  };

  const handleTagClick = (tag) => {
    setDiscoverQuery(tag);
    setActivePage("discover");
  };

  const handleNavigate = (item) => {
    if (item.id === "profile") setProfileUsername("");
    if (item.id === "discover") setDiscoverQuery("");
    setActivePage(item.id);
  };

  const handleLogout = async () => {
    await api.logout();
    setUser({ isAuthenticated: false });
    showToast("Você saiu da sua conta.");
  };

  const savedPosts = posts.filter((p) => savedIds.has(p.id));

  return (
    <AppLayout
      user={user}
      activeItem={activePage}
      onNavigate={handleNavigate}
      onOpenAuth={() => setAuthOpen(true)}
      onLogout={handleLogout}
      onCreatePost={handleCreatePost}
      csrfToken={user.csrfToken || ""}
    >
      {activePage === "home" && (
        <div className="page-container dj-feed-layout">
          <div className="dj-feed-column">
            <div className="dj-feed-tabs glass-panel" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={feedTab === "for-you"}
                className={feedTab === "for-you" ? "active" : ""}
                onClick={() => setFeedTab("for-you")}
              >
                Para Você
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={feedTab === "following"}
                className={feedTab === "following" ? "active" : ""}
                onClick={() => {
                  if (!requireAuth()) return;
                  setFeedTab("following");
                }}
              >
                Seguindo
              </button>
              <button
                type="button"
                role="tab"
                onClick={() => setActivePage("reels")}
              >
                <i className="bi bi-play-btn-fill" /> Reels
              </button>
            </div>

            <StoriesBar
              stories={stories}
              currentUser={user}
              onCreatePost={() => {
                if (requireAuth()) {
                  document.querySelector(".dj-nav-create")?.click();
                }
              }}
              onOpenProfile={openProfile}
            />

            {loadingFeed ? (
              <div className="dj-feed-skeletons">
                <div className="dj-skeleton-card glass-panel" />
                <div className="dj-skeleton-card glass-panel" />
              </div>
            ) : posts.length === 0 ? (
              <div className="dj-empty-state glass-panel">
                <i className="bi bi-stars" />
                <h2>O feed está esperando por você</h2>
                <p>Publique uma foto, vídeo ou áudio ou siga criadores em Explorar.</p>
                <div className="dj-empty-actions">
                  <button
                    type="button"
                    className="dj-primary-btn"
                    onClick={() => {
                      if (requireAuth()) document.querySelector(".dj-nav-create")?.click();
                    }}
                  >
                    Criar publicação
                  </button>
                  <button
                    type="button"
                    className="dj-secondary-btn"
                    onClick={() => setActivePage("discover")}
                  >
                    Explorar criadores
                  </button>
                </div>
              </div>
            ) : (
              <div className="dj-feed-list">
                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUser={user}
                    isSaved={savedIds.has(post.id)}
                    onLike={handleLike}
                    onComment={handleComment}
                    onFollow={handleFollow}
                    onSave={handleSave}
                    onShare={handleShare}
                    onOpenProfile={openProfile}
                    onTagClick={handleTagClick}
                  />
                ))}
              </div>
            )}
          </div>

          <aside className="dj-right-rail">
            {!user.isAuthenticated ? (
              <div className="dj-rail-card glass-panel">
                <h3>Bem-vindo ao djogle</h3>
                <p>Fotos, vídeos curtos estilo Reels, áudios e mensagens em um só lugar.</p>
                <button type="button" className="dj-share-button" onClick={() => setAuthOpen(true)}>
                  Entrar ou criar conta
                </button>
              </div>
            ) : (
              <div className="dj-rail-card glass-panel dj-rail-me">
                <button type="button" className="dj-post-author" onClick={() => openProfile("")}>
                  {user.avatarUrl ? (
                    <img className="dj-post-avatar" src={user.avatarUrl} alt={user.username} />
                  ) : (
                    <div className="dj-post-avatar dj-avatar-fallback">
                      {(user.username || "?").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <strong>@{user.username}</strong>
                    <span>{user.display_name}</span>
                  </div>
                </button>
              </div>
            )}

            {suggestedUsers.length > 0 && (
              <div className="dj-rail-card glass-panel">
                <div className="dj-rail-head">
                  <h4>Sugestões para você</h4>
                  <button type="button" onClick={() => setActivePage("discover")}>
                    Ver tudo
                  </button>
                </div>
                <div className="dj-suggested-list">
                  {suggestedUsers.slice(0, 5).map((u) => (
                    <div key={u.id} className="dj-suggested-row">
                      <button
                        type="button"
                        className="dj-post-author"
                        onClick={() => openProfile(u.username)}
                      >
                        {u.avatarUrl ? (
                          <img className="dj-post-avatar sm" src={u.avatarUrl} alt={u.username} />
                        ) : (
                          <div className="dj-post-avatar sm dj-avatar-fallback">
                            {u.username.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <strong>@{u.username}</strong>
                          <span>{u.followersCount} seguidores</span>
                        </div>
                      </button>
                      <button
                        type="button"
                        className={`dj-follow-pill sm ${u.isFollowing ? "following" : ""}`}
                        onClick={() => handleFollow(u.id)}
                      >
                        {u.isFollowing ? "Seguindo" : "Seguir"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {activePage === "reels" && (
        <ReelsView
          posts={posts}
          savedIds={savedIds}
          onLike={handleLike}
          onFollow={handleFollow}
          onShare={handleShare}
          onSave={handleSave}
          onComment={handleComment}
          onOpenProfile={openProfile}
          onCreatePost={() => {
            if (requireAuth()) document.querySelector(".dj-nav-create")?.click();
          }}
        />
      )}

      {activePage === "discover" && (
        <DiscoverView
          initialQuery={discoverQuery}
          onFollow={handleFollow}
          onOpenProfile={openProfile}
          onSelectPost={(post) => setSelectedPost(post)}
        />
      )}

      {activePage === "messages" && (
        <MessagesView currentUser={user} onOpenAuth={() => setAuthOpen(true)} />
      )}

      {activePage === "activities" && (
        <ActivitiesView
          currentUser={user}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenProfile={openProfile}
        />
      )}

      {activePage === "profile" && (
        <ProfileView
          username={profileUsername}
          currentUser={user}
          savedPosts={savedPosts}
          onFollow={handleFollow}
          onOpenAuth={() => setAuthOpen(true)}
          onSelectPost={(post) => setSelectedPost(post)}
          onProfileUpdated={loadMe}
          onCreatePost={() => {
            if (requireAuth()) document.querySelector(".dj-nav-create")?.click();
          }}
        />
      )}

      {selectedPost && (
        <div
          className="dj-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedPost(null);
          }}
        >
          <div className="dj-post-modal-wrap">
            <button
              type="button"
              className="dj-post-modal-close"
              onClick={() => setSelectedPost(null)}
              aria-label="Fechar"
            >
              <i className="bi bi-x-lg" />
            </button>
            <PostCard
              post={selectedPost}
              currentUser={user}
              isSaved={savedIds.has(selectedPost.id)}
              onLike={handleLike}
              onComment={handleComment}
              onFollow={handleFollow}
              onSave={handleSave}
              onShare={handleShare}
              onOpenProfile={(u) => {
                setSelectedPost(null);
                openProfile(u);
              }}
              onTagClick={(tag) => {
                setSelectedPost(null);
                handleTagClick(tag);
              }}
            />
          </div>
        </div>
      )}

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(userData) => {
          setUser(userData);
          showToast(`Bem-vindo, @${userData.username}!`);
        }}
      />

      {toast && (
        <div className="dj-toast" role="status">
          {toast}
        </div>
      )}
    </AppLayout>
  );
}

export default App;
