import { useEffect, useRef, useState, useCallback } from "react";

/**
 * ImageCropperModal
 *
 * Props:
 *  open          – boolean
 *  onClose       – () => void
 *  onCrop        – (blob: Blob) => void   called with the cropped image blob
 *  shape         – "circle" | "rect"      default "rect"
 *  aspectRatio   – number (w/h)           only for "rect"; default 3 (banner)
 *  title         – string
 */
export default function ImageCropperModal({
  open,
  onClose,
  onCrop,
  shape = "rect",
  aspectRatio = 3,
  title = "Crop your image",
}) {
  const fileInputRef   = useRef(null);
  const canvasRef      = useRef(null);
  const containerRef   = useRef(null);

  // Image state
  const [imgSrc,   setImgSrc]   = useState(null);
  const [imgEl,    setImgEl]    = useState(null);

  // Pan / zoom state
  const [scale,    setScale]    = useState(1);
  const [offset,   setOffset]   = useState({ x: 0, y: 0 });

  // Drag state (refs to avoid stale closures)
  const dragging   = useRef(false);
  const lastPos    = useRef({ x: 0, y: 0 });

  // ── Reset when modal opens / closes ─────────────────────────────────
  useEffect(() => {
    if (!open) {
      setImgSrc(null);
      setImgEl(null);
      setScale(1);
      setOffset({ x: 0, y: 0 });
    }
  }, [open]);

  // ── Load image element when src is set ──────────────────────────────
  useEffect(() => {
    if (!imgSrc) return;
    const el = new Image();
    el.onload = () => {
      setImgEl(el);
      setScale(1);
      setOffset({ x: 0, y: 0 });
    };
    el.src = imgSrc;
  }, [imgSrc]);

  // ── Draw on canvas whenever anything changes ─────────────────────────
  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    draw();
  }, [imgEl, scale, offset, shape, aspectRatio]); // eslint-disable-line

  const CROP_W = 400; // canvas logical width
  const CROP_H = shape === "circle" ? 400 : Math.round(CROP_W / aspectRatio);

  function draw() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width  = CROP_W;
    canvas.height = CROP_H;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, CROP_W, CROP_H);

    // Draw full image (transformed)
    const iw = imgEl.naturalWidth  * scale;
    const ih = imgEl.naturalHeight * scale;
    const dx = (CROP_W - iw) / 2 + offset.x;
    const dy = (CROP_H - ih) / 2 + offset.y;
    ctx.drawImage(imgEl, dx, dy, iw, ih);

    // Darken overlay outside crop area
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, CROP_W, CROP_H);

    // Cut out the crop shape (destination-out)
    ctx.globalCompositeOperation = "destination-out";
    if (shape === "circle") {
      const r = Math.min(CROP_W, CROP_H) / 2 - 8;
      ctx.beginPath();
      ctx.arc(CROP_W / 2, CROP_H / 2, r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const pad = 24;
      ctx.beginPath();
      ctx.roundRect(pad, pad, CROP_W - pad * 2, CROP_H - pad * 2, 8);
      ctx.fill();
    }
    ctx.restore();

    // Redraw image only inside crop shape (on top of overlay)
    ctx.save();
    ctx.globalCompositeOperation = "destination-over";
    ctx.drawImage(imgEl, dx, dy, iw, ih);
    ctx.restore();

    // Dashed border around crop area
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth   = 1.5;
    ctx.setLineDash([5, 4]);
    if (shape === "circle") {
      const r = Math.min(CROP_W, CROP_H) / 2 - 8;
      ctx.beginPath();
      ctx.arc(CROP_W / 2, CROP_H / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const pad = 24;
      ctx.beginPath();
      ctx.roundRect(pad, pad, CROP_W - pad * 2, CROP_H - pad * 2, 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ── Mouse / Touch drag ───────────────────────────────────────────────
  const onMouseDown = (e) => {
    dragging.current = true;
    lastPos.current  = { x: e.clientX, y: e.clientY };
  };
  const onMouseMove = useCallback((e) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    lastPos.current = { x: e.clientX, y: e.clientY };
    setOffset(o => ({ x: o.x + dx, y: o.y + dy }));
  }, []);
  const onMouseUp = () => { dragging.current = false; };

  const onTouchStart = (e) => {
    dragging.current = true;
    lastPos.current  = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchMove = (e) => {
    if (!dragging.current) return;
    const dx = e.touches[0].clientX - lastPos.current.x;
    const dy = e.touches[0].clientY - lastPos.current.y;
    lastPos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    setOffset(o => ({ x: o.x + dx, y: o.y + dy }));
  };
  const onTouchEnd = () => { dragging.current = false; };

  // ── Wheel zoom ───────────────────────────────────────────────────────
  const onWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.08 : 0.08;
    setScale(s => Math.min(5, Math.max(0.2, s + delta)));
  };

  // ── File input ───────────────────────────────────────────────────────
  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImgSrc(url);
    e.target.value = "";
  };

  // ── Produce cropped Blob ─────────────────────────────────────────────
  const handleCrop = () => {
    if (!imgEl || !canvasRef.current) return;

    const outCanvas = document.createElement("canvas");
    const pad       = shape === "circle" ? 8 : 24;
    const cropW     = CROP_W - pad * 2;
    const cropH     = CROP_H - pad * 2;

    outCanvas.width  = cropW;
    outCanvas.height = cropH;
    const ctx = outCanvas.getContext("2d");

    // Clip to shape
    if (shape === "circle") {
      ctx.beginPath();
      ctx.arc(cropW / 2, cropH / 2, cropW / 2, 0, Math.PI * 2);
      ctx.clip();
    }

    // Compute where the image is relative to crop area
    const iw = imgEl.naturalWidth  * scale;
    const ih = imgEl.naturalHeight * scale;
    const imgX = (CROP_W - iw) / 2 + offset.x - pad;
    const imgY = (CROP_H - ih) / 2 + offset.y - pad;
    ctx.drawImage(imgEl, imgX, imgY, iw, ih);

    outCanvas.toBlob((blob) => {
      onCrop(blob);
      onClose();
    }, "image/jpeg", 0.92);
  };

  if (!open) return null;

  return (
    <div className="crop-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="crop-modal">
        {/* Header */}
        <div className="crop-modal-header">
          <span className="crop-modal-title">{title}</span>
          <button className="crop-modal-close" onClick={onClose} aria-label="Close">
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>close</span>
          </button>
        </div>

        {/* Body */}
        <div className="crop-modal-body">
          {!imgSrc ? (
            /* Drop zone */
            <div
              className="crop-dropzone"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add("crop-dropzone--over"); }}
              onDragLeave={(e) => e.currentTarget.classList.remove("crop-dropzone--over")}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.classList.remove("crop-dropzone--over");
                const file = e.dataTransfer.files?.[0];
                if (file && file.type.startsWith("image/")) {
                  setImgSrc(URL.createObjectURL(file));
                }
              }}
            >
              <span className="material-symbols-outlined crop-dropzone-icon">add_photo_alternate</span>
              <div className="crop-dropzone-title">Click or drag &amp; drop an image</div>
              <div className="crop-dropzone-sub">PNG, JPG, WEBP · up to 10 MB</div>
            </div>
          ) : (
            /* Canvas */
            <div
              ref={containerRef}
              className="crop-canvas-wrap"
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onMouseUp={onMouseUp}
              onMouseLeave={onMouseUp}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
              onWheel={onWheel}
            >
              <canvas
                ref={canvasRef}
                className="crop-canvas"
                style={{ cursor: "grab", userSelect: "none" }}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="crop-modal-footer">
          {imgSrc && (
            <>
              {/* Zoom slider */}
              <div className="crop-zoom-row">
                <span className="material-symbols-outlined" style={{ fontSize: 16, color: "var(--text-muted)" }}>zoom_out</span>
                <input
                  type="range" min={0.2} max={3} step={0.02}
                  value={scale}
                  onChange={(e) => setScale(parseFloat(e.target.value))}
                  className="crop-zoom-slider"
                />
                <span className="material-symbols-outlined" style={{ fontSize: 16, color: "var(--text-muted)" }}>zoom_in</span>
              </div>
              <div className="crop-hint">Drag to reposition · scroll or use slider to zoom</div>
              <button
                className="btn btn-ghost btn-sm"
                style={{ marginRight: "auto" }}
                onClick={() => { setImgSrc(null); setImgEl(null); }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 15 }}>refresh</span>
                Change image
              </button>
            </>
          )}

          <button className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button>

          {imgSrc && (
            <button className="btn btn-primary" onClick={handleCrop}>
              <span className="material-symbols-outlined" style={{ fontSize: 15 }}>crop</span>
              Set image
            </button>
          )}

          {!imgSrc && (
            <button className="btn btn-primary" onClick={() => fileInputRef.current?.click()}>
              <span className="material-symbols-outlined" style={{ fontSize: 15 }}>upload</span>
              Upload image
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={onFileChange}
        />
      </div>
    </div>
  );
}
