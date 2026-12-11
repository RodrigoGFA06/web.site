import React, { useEffect, useState } from "react";
import { api } from "../api/client";

export function ProfileView({
  username = "",
  currentUser,
  savedPosts = [],
  onFollow,
  onOpenAuth,
  onSelectPost,
  onProfileUpdated,
  onCreatePost,
}) {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("posts");
  const [editOpen, setEditOpen] = useState(false);
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [website, setWebsite] = useState("");
  const [firstName, setFirstName] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadProfile = async () => {
    if (!username && !currentUser?.isAuthenticated) {
      setData(null);
      return;
    }
    try {
      const res = await api.profile(username);
      setData(res);
      setBio(res.profile?.bio || "");
      setLocation(res.profile?.location || "");
      setWebsite(res.profile?.website || "");
      setFirstName(res.profile?.first_name || "");
    } catch {
      setData(null);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [username, currentUser?.isAuthenticated]);

  if (!username && !currentUser?.isAuthenticated) {
    return (
      <div className="page-container">
        <div className="dj-empty-state glass-panel">
          <i className="bi bi-person-circle" />
          <h2>Seu perfil no djogle</h2>
          <p>Entre ou crie uma conta para personalizar seu perfil, capa, bio e publicações.</p>
          <button type="button" className="dj-primary-btn" onClick={onOpenAuth}>
            Entrar ou criar conta
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="page-container">
        <div className="dj-empty-state glass-panel">
          <p>Carregando perfil...</p>
        </div>
      </div>
    );
  }

  const { profile, isOwnProfile, posts } = data;
  const videoPosts = posts.filter((p) => p.videoUrl);
  const displayedPosts =
    tab === "videos" ? videoPosts : tab === "saved" ? savedPosts : posts;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("first_name", firstName);
      formData.append("bio", bio);
      formData.append("location", location);
      formData.append("website", website);
      if (avatarFile) formData.append("avatar", avatarFile);
      if (coverFile) formData.append("cover", coverFile);
      const updated = await api.updateProfile(formData);
      setData(updated);
      setEditOpen(false);
      setAvatarFile(null);
      setCoverFile(null);
      onProfileUpdated?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container dj-profile-page">
      <section className="dj-profile-hero glass-panel">
        <div className="dj-profile-cover">
          {profile.coverUrl ? (
            <img src={profile.coverUrl} alt="Capa do perfil" />
          ) : (
            <div className="dj-profile-cover-gradient" />
          )}
        </div>

        <div className="dj-profile-header-body">
          <div className="dj-profile-avatar-wrap">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} alt={profile.username} />
            ) : (
              <div className="dj-avatar-fallback xl">
                {(profile.username || "?").charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div className="dj-profile-meta">
            <div className="dj-profile-title-row">
              <div>
                <h2>{profile.display_name}</h2>
                <span>@{profile.username}</span>
              </div>

              {isOwnProfile ? (
                <div className="dj-profile-btn-group">
                  <button type="button" className="dj-secondary-btn" onClick={() => setEditOpen(true)}>
                    <i className="bi bi-pencil-square" /> Editar perfil
                  </button>
                  <button type="button" className="dj-primary-btn" onClick={onCreatePost}>
                    <i className="bi bi-plus-lg" /> Novo post
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className={`dj-follow-pill lg ${profile.isFollowing ? "following" : ""}`}
                  onClick={async () => {
                    await onFollow?.(profile.id);
                    loadProfile();
                  }}
                >
                  {profile.isFollowing ? "Seguindo" : "Seguir"}
                </button>
              )}
            </div>

            <div className="dj-profile-stats">
              <div><strong>{profile.postsCount}</strong><span>publicações</span></div>
              <div><strong>{profile.followersCount}</strong><span>seguidores</span></div>
              <div><strong>{profile.followingCount}</strong><span>seguindo</span></div>
            </div>

            {profile.bio && <p className="dj-profile-bio">{profile.bio}</p>}

            <div className="dj-profile-links">
              {profile.location && (
                <span><i className="bi bi-geo-alt" /> {profile.location}</span>
              )}
              {profile.website && (
                <a href={profile.website} target="_blank" rel="noreferrer">
                  <i className="bi bi-link-45deg" /> {profile.website}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="dj-profile-tabs">
        <button type="button" className={tab === "posts" ? "active" : ""} onClick={() => setTab("posts")}>
          <i className="bi bi-grid-3x3" /> Publicações
        </button>
        <button type="button" className={tab === "videos" ? "active" : ""} onClick={() => setTab("videos")}>
          <i className="bi bi-play-btn" /> Reels
        </button>
        {isOwnProfile && (
          <button type="button" className={tab === "saved" ? "active" : ""} onClick={() => setTab("saved")}>
            <i className="bi bi-bookmark" /> Salvos
          </button>
        )}
      </div>

      {displayedPosts.length === 0 ? (
        <div className="dj-empty-state glass-panel">
          <i className="bi bi-camera" />
          <p>Nenhuma publicação nesta aba ainda.</p>
        </div>
      ) : (
        <div className="dj-explore-grid">
          {displayedPosts.map((post) => (
            <button
              key={post.id}
              type="button"
              className="dj-explore-tile"
              onClick={() => onSelectPost?.(post)}
            >
              {post.imageUrl ? (
                <img src={post.imageUrl} alt={post.content} />
              ) : post.videoUrl ? (
                <video src={post.videoUrl} muted playsInline />
              ) : (
                <div className="dj-explore-text-tile">
                  <i className="bi bi-quote" />
                  <p>{post.content}</p>
                </div>
              )}
              {post.videoUrl && <span className="dj-tile-badge"><i className="bi bi-play-fill" /></span>}
              <div className="dj-explore-overlay">
                <span><i className="bi bi-heart-fill" /> {post.likesCount}</span>
                <span><i className="bi bi-chat-fill" /> {post.commentsCount}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {editOpen && (
        <div className="dj-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setEditOpen(false)}>
          <section className="dj-create-modal dj-edit-profile-modal" role="dialog" aria-modal="true">
            <header className="dj-modal-header">
              <h2>Editar perfil</h2>
              <button type="button" className="dj-modal-close" onClick={() => setEditOpen(false)}>
                <i className="bi bi-x-lg" />
              </button>
            </header>
            <form className="dj-edit-form" onSubmit={handleSaveProfile}>
              <label>
                Nome de exibição
                <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </label>
              <label>
                Bio
                <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
              </label>
              <label>
                Localização
                <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} />
              </label>
              <label>
                Site / Link
                <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." />
              </label>
              <div className="dj-edit-files">
                <label>
                  Foto de perfil
                  <input type="file" accept="image/*" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)} />
                </label>
                <label>
                  Imagem de capa
                  <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} />
                </label>
              </div>
              <button type="submit" className="dj-share-button" disabled={saving}>
                {saving ? "Salvando..." : "Salvar alterações"}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default ProfileView;

