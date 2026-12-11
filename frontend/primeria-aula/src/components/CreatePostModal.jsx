import React, { useEffect, useMemo, useRef, useState } from "react";

const MEDIA_TYPES = {
  image: {
    label: "Foto",
    icon: "bi-image",
    accept: "image/*",
    formats: "JPG, PNG, GIF, WEBP",
    prompt: "Arraste uma foto ou clique para selecionar",
  },
  video: {
    label: "Vídeo",
    icon: "bi-camera-video",
    accept: "video/*",
    formats: "MP4, MOV, AVI, WEBM",
    prompt: "Arraste um vídeo ou clique para selecionar",
  },
  audio: {
    label: "Áudio",
    icon: "bi-music-note-beamed",
    accept: "audio/*",
    formats: "MP3, WAV, OGG, M4A",
    prompt: "Arraste um áudio ou clique para selecionar",
  },
};

function Avatar({ user }) {
  if (user?.avatarUrl) {
    return <img className="dj-post-avatar" src={user.avatarUrl} alt="" />;
  }
  const initial = (user?.username || "?").trim().charAt(0).toUpperCase() || "?";
  return <div className="dj-post-avatar dj-avatar-fallback" aria-hidden="true">{initial}</div>;
}

export function CreatePostModal({
  open,
  onClose,
  user,
  postAction = "/api/posts/create/",
  csrfToken = "",
  onSubmit,
}) {
  const [caption, setCaption] = useState("");
  const [mediaType, setMediaType] = useState("image");
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("dj-modal-open");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("dj-modal-open");
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setCaption("");
      setFile(null);
      setMediaType("image");
      setDragging(false);
      setSubmitting(false);
      setError("");
    }
  }, [open]);

  if (!open) return null;

  const current = MEDIA_TYPES[mediaType];
  const charClass = caption.length > 2000 ? "danger" : caption.length > 1800 ? "warning" : "";

  const chooseFile = (selected) => {
    if (!selected) return;
    if (!selected.type.startsWith(`${mediaType}/`)) {
      setError(`Selecione um arquivo de ${current.label.toLowerCase()} válido.`);
      return;
    }
    setError("");
    setFile(selected);
  };

  const handleSubmit = async (event) => {
    if (onSubmit) {
      event.preventDefault();
      setSubmitting(true);
      setError("");
      try {
        const data = new FormData(event.currentTarget);
        await onSubmit(data, event);
        onClose?.();
      } catch (err) {
        setError(err?.message || "Não foi possível publicar agora.");
      } finally {
        setSubmitting(false);
      }
    }
  };

  const renderPreview = () => {
    if (!file || !previewUrl) return null;
    return (
      <div className="dj-media-preview">
        <button
          type="button"
          className="dj-remove-media"
          onClick={() => {
            setFile(null);
            if (inputRef.current) inputRef.current.value = "";
          }}
          aria-label="Remover mídia"
        >
          <i className="bi bi-x" />
        </button>
        {mediaType === "image" && <img src={previewUrl} alt="Prévia da publicação" />}
        {mediaType === "video" && <video src={previewUrl} controls />}
        {mediaType === "audio" && (
          <div className="dj-audio-preview">
            <i className="bi bi-music-note-beamed" aria-hidden="true" />
            <span className="dj-audio-filename" title={file.name}>{file.name}</span>
            <audio src={previewUrl} controls />
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="dj-modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <section className="dj-create-modal" role="dialog" aria-modal="true" aria-labelledby="dj-create-title">
        <header className="dj-modal-header">
          <h2 id="dj-create-title">Criar nova publicação</h2>
          <button type="button" className="dj-modal-close" onClick={onClose} aria-label="Fechar">
            <i className="bi bi-x-lg" />
          </button>
        </header>

        <form action={postAction} method="post" encType="multipart/form-data" onSubmit={handleSubmit}>
          {csrfToken && <input type="hidden" name="csrfmiddlewaretoken" value={csrfToken} />}
          <div className="dj-author-row">
            <Avatar user={user} />
            <div>
              <strong>@{user?.username || "Usuário"}</strong>
              <span>Publicação pública · Feed &amp; Reels</span>
            </div>
          </div>

          <div className="dj-caption-wrap">
            <textarea
              id="dj-post-caption"
              name="content"
              maxLength={2200}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="O que está acontecendo? Use #hashtags ou conte uma história..."
              aria-label="Legenda da publicação"
            />
            <div className={`dj-char-counter ${charClass}`} aria-live="polite">
              {caption.length} / 2200
            </div>
          </div>

          <div className="dj-post-divider" />
          <div className="dj-media-section">
            <p className="dj-section-eyebrow">Adicionar mídia</p>
            <div className="dj-media-tabs" role="tablist" aria-label="Tipo de mídia">
              {Object.entries(MEDIA_TYPES).map(([type, config]) => (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  aria-selected={mediaType === type}
                  className={mediaType === type ? "active" : ""}
                  onClick={() => {
                    setMediaType(type);
                    setFile(null);
                    setError("");
                    if (inputRef.current) inputRef.current.value = "";
                  }}
                >
                  <i className={`bi ${config.icon}`} aria-hidden="true" /> {config.label}
                </button>
              ))}
            </div>

            <input
              ref={inputRef}
              className="dj-hidden-file"
              type="file"
              name={mediaType}
              accept={current.accept}
              onChange={(e) => chooseFile(e.target.files?.[0])}
            />

            {!file ? (
              <button
                type="button"
                className={`dj-media-drop ${dragging ? "drag-over" : ""}`}
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false); }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  chooseFile(e.dataTransfer.files?.[0]);
                }}
              >
                <i className={`bi ${mediaType === "video" ? "bi-film" : mediaType === "audio" ? "bi-music-note-list" : "bi-cloud-arrow-up"}`} />
                <span>{current.prompt.split("clique")[0]}<b>clique para selecionar</b></span>
                <small>{current.formats}</small>
              </button>
            ) : renderPreview()}

            {error && <p className="dj-form-error" role="alert">{error}</p>}
          </div>

          <footer className="dj-modal-footer">
            <button className="dj-share-button" type="submit" disabled={submitting || (!caption.trim() && !file)}>
              <i className="bi bi-send-fill" aria-hidden="true" />
              {submitting ? "Publicando..." : "Compartilhar publicação"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default CreatePostModal;
