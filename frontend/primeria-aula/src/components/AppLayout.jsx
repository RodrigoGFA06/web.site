import React, { useState } from "react";
import Sidebar from "./Sidebar";
import CreatePostModal from "./CreatePostModal";
import ParticleBackground from "./ParticleBackground";

export function AppLayout({
  children,
  user = { isAuthenticated: false },
  activeItem = "home",
  navItems,
  onNavigate,
  onOpenAuth,
  onLogout,
  logoutAction,
  csrfToken = "",
  postAction = "/api/posts/create/",
  onCreatePost,
  onOpenCreate,
  particles = true,
  particleCount = 95,
  className = "",
}) {
  const [createOpen, setCreateOpen] = useState(false);

  const openCreate = () => {
    if (!user?.isAuthenticated) {
      onOpenAuth?.();
      return;
    }
    setCreateOpen(true);
    onOpenCreate?.();
  };

  return (
    <div className={`dj-app ${className}`.trim()}>
      <ParticleBackground enabled={particles} count={particleCount} />
      <Sidebar
        user={user}
        activeItem={activeItem}
        navItems={navItems}
        onNavigate={onNavigate}
        onCreatePost={openCreate}
        onOpenAuth={onOpenAuth}
        onLogout={onLogout}
        logoutAction={logoutAction}
        csrfToken={csrfToken}
      />
      <main className="dj-main has-sidebar">
        {children}
      </main>
      <CreatePostModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        user={user}
        postAction={postAction}
        csrfToken={csrfToken}
        onSubmit={onCreatePost}
      />
    </div>
  );
}

export default AppLayout;
