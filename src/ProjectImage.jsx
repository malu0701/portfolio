import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

function ImagePreview({ src, alt, width, height, onClose }) {
  const dialogRef = useRef(null);
  const [zoomed, setZoomed] = useState(false);
  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
    };
  }, []);

  function dismissBackdrop(event) {
    if (event.target !== dialogRef.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
  }

  return createPortal(
    <dialog className="image-preview" ref={dialogRef} aria-label="作品大图" onCancel={onClose} onClose={onClose} onClick={dismissBackdrop}>
      <div className="image-preview-toolbar">
        <span>作品大图</span>
        <div>
          <button type="button" aria-pressed={zoomed} onClick={() => setZoomed(value => !value)}>{zoomed ? '适应宽度' : '放大细节'}</button>
          <a href={src} target="_blank" rel="noreferrer">查看原图</a>
          <button type="button" className="image-preview-close" onClick={onClose} aria-label="关闭大图">关闭 <span aria-hidden="true">×</span></button>
        </div>
      </div>
      <div className="image-preview-scroll" data-zoomed={zoomed}>
        <img src={src} alt={alt} width={width} height={height} style={zoomed ? { width: Math.max(width || 0, 1800), maxWidth: 'none' } : undefined} />
      </div>
    </dialog>, document.body,
  );
}

export default function ProjectImage({ src, alt, width, height, loading = 'lazy' }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  function closePreview() {
    setOpen(false);
    requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
  }
  return <>
    <button ref={triggerRef} type="button" className="project-image-trigger" onClick={() => setOpen(true)} aria-label={`放大查看：${alt}`}>
      <img src={src} alt={alt} width={width} height={height} loading={loading} decoding="async" />
      <span className="project-image-hint" aria-hidden="true">查看大图</span>
    </button>
    {open && <ImagePreview src={src} alt={alt} width={width} height={height} onClose={closePreview} />}
  </>;
}
