// src/components/FileUpload.jsx
// Komponen upload foto dengan drag & drop

import { useState, useRef } from "react";
import { uploadApi } from "../api/api";

export default function FileUpload({ onUpload, context = "general", currentUrl }) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentUrl || null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;

    // Validasi tipe & ukuran
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      return setError("Hanya file gambar yang diizinkan (JPG, PNG, WebP, GIF)");
    }
    if (file.size > 5 * 1024 * 1024) {
      return setError("Ukuran file maksimal 5MB");
    }

    setError("");
    setUploading(true);

    // Preview lokal dulu
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    try {
      const fileUrl = await uploadApi.uploadFile(file, context);
      onUpload(fileUrl);
    } catch (err) {
      setError("Upload gagal. Coba lagi.");
      setPreview(currentUrl || null);
      console.error("Upload error:", err);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  return (
    <div>
      <div
        className={`file-upload-zone ${dragging ? "dragging" : ""} ${uploading ? "uploading" : ""}`}
        onClick={() => !uploading && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        {preview ? (
          <div className="file-preview">
            <img src={preview} alt="Preview" />
            {!uploading && (
              <div className="file-preview-overlay">
                <span>Ganti foto</span>
              </div>
            )}
            {uploading && (
              <div className="file-uploading">
                <div className="spinner" />
                <span>Mengupload...</span>
              </div>
            )}
          </div>
        ) : (
          <div className="file-upload-placeholder">
            <span style={{ fontSize: "2rem" }}>{uploading ? "" : "📎"}</span>
            {uploading ? (
              <><div className="spinner" /><span>Mengupload...</span></>
            ) : (
              <>
                <span style={{ fontWeight: 600, color: "var(--text-secondary)" }}>
                  Klik atau drag foto ke sini
                </span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  JPG, PNG, WebP, GIF — max 5MB
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {error && (
        <p style={{ color: "var(--danger)", fontSize: "0.8rem", marginTop: "0.5rem" }}>
          {error}
        </p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={(e) => handleFile(e.target.files[0])}
      />

      <style>{`
        .file-upload-zone {
          border: 2px dashed var(--border);
          border-radius: var(--radius-md);
          min-height: 120px;
          cursor: pointer;
          transition: var(--transition);
          overflow: hidden;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .file-upload-zone:hover,
        .file-upload-zone.dragging {
          border-color: var(--primary);
          background: rgba(124,58,237,0.05);
        }
        .file-upload-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.4rem;
          padding: 1.5rem;
          text-align: center;
        }
        .file-preview {
          width: 100%;
          position: relative;
        }
        .file-preview img {
          width: 100%;
          max-height: 200px;
          object-fit: cover;
          display: block;
        }
        .file-preview-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.2s;
          color: #fff;
          font-weight: 600;
        }
        .file-preview:hover .file-preview-overlay { opacity: 1; }
        .file-uploading {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.6);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          color: #fff;
          font-size: 0.875rem;
        }
      `}</style>
    </div>
  );
}
