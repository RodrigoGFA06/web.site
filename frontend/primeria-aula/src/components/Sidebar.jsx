import React from "react";

const DEFAULT_ITEMS = [
  { id: "home", label: "Para Você", icon: "bi-house-door", activeIcon: "bi-house-door-fill", href: "/" },
  { id: "reels", label: "Reels", icon: "bi-play-btn", activeIcon: "bi-play-btn-fill", href: "#reels" },
  { id: "discover", label: "Explorar", icon: "bi-compass", activeIcon: "bi-compass-fill", href: "#discover" },
  { id: "messages", label: "Mensagens", icon: "bi-chat-dots", activeIcon: "bi-chat-dots-fill", href: "#messages" },
  { id: "activities", label: "Atividades", icon: "bi-heart", activeIcon: "bi-heart-fill", href: "#activities" },
  { id: "create", label: "Criar", icon: "bi-plus-square", activeIcon: "bi-plus-square-fill", action: "create" },
  { id: "profile", label: "Perfil", icon: "bi-person-circle", activeIcon: "bi-person-fill", href: "#profile" },
];

export function Sidebar({
  user,
  activeItem = "home",
  navItems = DEFAULT_ITEMS,
  onNavigate,
  onCreatePost,
  onOpenAuth,
  onLogout,
  logoutAction = "/logout/",
  csrfToken = "",
}) {
  const handleNavigation = (event, item) => {
    event.preventDefault();
    if (item.action === "create") {
      onCreatePost?.();
      return;
    }
    onNavigate?.(item, event);
  };

  return (
    <aside className="dj-sidebar glass-panel" aria-label="Navegação principal">
      <a
        className="dj-sidebar-logo"
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onNavigate?.({ id: "home", href: "/" }, e);
        }}
      >
        <i className="bi bi-stars dj-logo-mobile-icon" aria-hidden="true" />
        <span className="dj-nav-label">
          <span className="dj-brand-gradient">djogle</span>
        </span>
      </a>

      <nav className="dj-nav-list">
        {navItems.map((item) => {
          const isActive = activeItem === item.id;
          const iconClass = isActive && item.activeIcon ? item.activeIcon : item.icon;
          return (
            <a
              key={item.id}
              href={item.href || "#"}
              className={`dj-nav-item ${isActive ? "active" : ""} ${item.action === "create" ? "dj-nav-create" : ""}`}
              aria-current={isActive ? "page" : undefined}
              onClick={(event) => handleNavigation(event, item)}
            >
              <i className={`bi ${iconClass}`} aria-hidden="true" />
              <span className="dj-nav-label">{item.label}</span>
            </a>
          );
        })}
      </nav>

      <div className="dj-sidebar-bottom">
        {user?.isAuthenticated ? (
          <>
            <button
              type="button"
              className="dj-nav-item dj-user-chip"
              onClick={(e) => onNavigate?.({ id: "profile", href: "#profile" }, e)}
            >
              {user.avatarUrl ? (
                <img className="dj-sidebar-avatar" src={user.avatarUrl} alt="" />
              ) : (
                <span className="dj-sidebar-avatar dj-avatar-fallback">
                  {(user.username || "?").charAt(0).toUpperCase()}
                </span>
              )}
              <span className="dj-nav-label dj-user-chip-text">
                <strong>@{user.username}</strong>
                <small>Ver perfil</small>
              </span>
            </button>

            {onLogout ? (
              <button type="button" className="dj-nav-item dj-logout" onClick={onLogout}>
                <i className="bi bi-box-arrow-right" aria-hidden="true" />
                <span className="dj-nav-label">Sair</span>
              </button>
            ) : (
              <form action={logoutAction} method="post">
                {csrfToken && <input type="hidden" name="csrfmiddlewaretoken" value={csrfToken} />}
                <button type="submit" className="dj-nav-item dj-logout">
                  <i className="bi bi-box-arrow-right" aria-hidden="true" />
                  <span className="dj-nav-label">Sair</span>
                </button>
              </form>
            )}
          </>
        ) : (
          <button type="button" className="dj-nav-item dj-login-cta" onClick={onOpenAuth}>
            <i className="bi bi-box-arrow-in-right" aria-hidden="true" />
            <span className="dj-nav-label">Entrar / Criar conta</span>
          </button>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
