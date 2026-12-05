import { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  Upload,
  Sparkles,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import type { PlayerElement, SpiritAnimal } from "../hooks/useSettings";

export interface AvatarCreatorModalProps {
  open: boolean;
  element: PlayerElement;
  spiritAnimal: SpiritAnimal;
  byokApiKey: string;
  currentAvatarUrl: string | null;
  onSaveAvatar: (dataUrl: string) => void;
  onRemoveAvatar: () => void;
  onClose: () => void;
}

const MAX_DIM = 512;

function downscaleImageToJpeg(
  source: HTMLImageElement | HTMLVideoElement,
  srcWidth: number,
  srcHeight: number
): { dataUrl: string; base64: string } {
  const side = Math.min(srcWidth, srcHeight);
  const sx = Math.max(0, Math.floor((srcWidth - side) / 2));
  const sy = Math.max(0, Math.floor((srcHeight - side) / 2));
  const outSize = Math.min(MAX_DIM, side || MAX_DIM);

  const canvas = document.createElement("canvas");
  canvas.width = outSize;
  canvas.height = outSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas context unavailable");
  }
  ctx.drawImage(source, sx, sy, side, side, 0, 0, outSize, outSize);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
  const base64 = dataUrl.replace(/^data:image\/\w+;base64,/, "");
  return { dataUrl, base64 };
}

export function AvatarCreatorModal({
  open,
  element,
  spiritAnimal,
  byokApiKey,
  currentAvatarUrl,
  onSaveAvatar,
  onRemoveAvatar,
  onClose,
}: AvatarCreatorModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  const [sourceBase64, setSourceBase64] = useState<string | null>(null);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    if (!open) {
      stopCamera();
      setStatusError(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        stopCamera();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      stopCamera();
    };
  }, [open, stopCamera, onClose]);

  const handleStartCamera = useCallback(async () => {
    setStatusError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatusError(
        "Webcam is not available in this browser — try Upload Photo instead."
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 512 },
          height: { ideal: 512 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch {
      setStatusError(
        "Could not access camera permission. You can upload a photo instead."
      );
    }
  }, []);

  const handleCapturePhoto = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    try {
      const { dataUrl, base64 } = downscaleImageToJpeg(
        video,
        video.videoWidth,
        video.videoHeight
      );
      setSourcePreview(dataUrl);
      setSourceBase64(base64);
      setGeneratedUrl(null);
      setStatusError(null);
      stopCamera();
    } catch {
      setStatusError("Could not capture photo — please try again.");
    }
  }, [stopCamera]);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setStatusError(null);
      stopCamera();

      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          try {
            const { dataUrl, base64 } = downscaleImageToJpeg(
              img,
              img.naturalWidth || img.width,
              img.naturalHeight || img.height
            );
            setSourcePreview(dataUrl);
            setSourceBase64(base64);
            setGeneratedUrl(null);
          } catch {
            setStatusError("Could not process that image file.");
          }
        };
        img.onerror = () => {
          setStatusError("Unsupported image format — try a PNG or JPEG photo.");
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
      e.target.value = "";
    },
    [stopCamera]
  );

  const handleGenerateAvatar = useCallback(async () => {
    if (!sourceBase64) return;
    setIsGenerating(true);
    setStatusError(null);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (byokApiKey.trim()) {
        headers["x-gemini-api-key"] = byokApiKey.trim();
      }
      const res = await fetch("/api/avatar", {
        method: "POST",
        headers,
        body: JSON.stringify({
          imageBase64: sourceBase64,
          mimeType: "image/jpeg",
          element,
          spiritAnimal,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        avatarDataUrl?: string;
        fallback?: boolean;
        reason?: string;
      };
      if (data.ok && data.avatarDataUrl) {
        setGeneratedUrl(data.avatarDataUrl);
      } else {
        setStatusError(
          data.reason ||
            "Wizard portrait generation needs a live Gemini API key. You can still play with your Spirit Animal crest!"
        );
      }
    } catch {
      setStatusError(
        "Could not reach the portrait enchantment service. You can still play with your Spirit Animal crest!"
      );
    } finally {
      setIsGenerating(false);
    }
  }, [sourceBase64, byokApiKey, element, spiritAnimal]);

  const handleSave = useCallback(() => {
    if (!generatedUrl) return;
    onSaveAvatar(generatedUrl);
    stopCamera();
    onClose();
  }, [generatedUrl, onSaveAvatar, stopCamera, onClose]);

  if (!open) return null;

  const displayAvatar = generatedUrl || currentAvatarUrl;

  return (
    <div
      className="gg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gg-avatar-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopCamera();
          onClose();
        }
      }}
    >
      <div className="gg-modal gg-avatar-modal">
        <header className="gg-modal-header">
          <div>
            <h2 id="gg-avatar-title" className="gg-modal-title">
              Wizard Portrait Mirror (Optional)
            </h2>
            <p className="gg-modal-subtitle">
              Turn a selfie into a stylized {element} wizard portrait. Photos are
              never saved on the server.
            </p>
          </div>
          <button
            type="button"
            className="gg-icon-btn gg-icon-btn-sm"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            aria-label="Close avatar creator"
          >
            <X size={18} />
          </button>
        </header>

        <div className="gg-avatar-actions-row">
          <button
            type="button"
            className="gg-btn"
            onClick={() => void handleStartCamera()}
            disabled={isGenerating}
          >
            <Camera size={16} aria-hidden="true" />
            <span>Take Photo (Webcam)</span>
          </button>

          <button
            type="button"
            className="gg-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={isGenerating}
          >
            <Upload size={16} aria-hidden="true" />
            <span>Upload Photo</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="gg-sr-input"
            onChange={handleFileChange}
            aria-label="Upload photo for wizard avatar"
          />

          {currentAvatarUrl && (
            <button
              type="button"
              className="gg-btn gg-btn-danger"
              onClick={() => {
                onRemoveAvatar();
                setGeneratedUrl(null);
              }}
              disabled={isGenerating}
            >
              <Trash2 size={15} aria-hidden="true" />
              <span>Remove Avatar</span>
            </button>
          )}
        </div>

        {/* Live Webcam Stage */}
        {cameraActive && (
          <div className="gg-avatar-camera-box">
            <video
              ref={videoRef}
              className="gg-avatar-video"
              autoPlay
              playsInline
              muted
            />
            <div className="gg-avatar-camera-controls">
              <button
                type="button"
                className="gg-btn gg-btn-primary gg-btn-sm"
                onClick={handleCapturePhoto}
              >
                <Camera size={15} aria-hidden="true" />
                <span>Capture Photo</span>
              </button>
              <button
                type="button"
                className="gg-btn gg-btn-sm"
                onClick={stopCamera}
              >
                <span>Cancel Camera</span>
              </button>
            </div>
          </div>
        )}

        {/* Preview Stage */}
        {!cameraActive && (
          <div className="gg-avatar-preview-grid">
            <div className="gg-avatar-slot-card">
              <span className="gg-avatar-slot-label">Your Photo</span>
              <div className="gg-avatar-circle-frame">
                {sourcePreview ? (
                  <img
                    src={sourcePreview}
                    alt="Uploaded selfie preview"
                    className="gg-avatar-img"
                  />
                ) : (
                  <span className="gg-avatar-placeholder">No photo yet</span>
                )}
              </div>
            </div>

            <div className="gg-avatar-slot-card">
              <span className="gg-avatar-slot-label">
                Wizard Portrait ({element})
              </span>
              <div className="gg-avatar-circle-frame is-magical">
                {isGenerating ? (
                  <Loader2 size={28} className="gg-spin" aria-hidden="true" />
                ) : displayAvatar ? (
                  <img
                    src={displayAvatar}
                    alt="Generated wizard portrait"
                    className="gg-avatar-img"
                  />
                ) : (
                  <span className="gg-avatar-placeholder">
                    Ready to enchant
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {statusError && (
          <div className="gg-avatar-notice" role="alert">
            <AlertCircle size={16} color="#FBBF24" aria-hidden="true" />
            <span>{statusError}</span>
          </div>
        )}

        <footer className="gg-avatar-footer">
          <button
            type="button"
            className="gg-btn"
            onClick={() => {
              stopCamera();
              onClose();
            }}
          >
            <span>Cancel</span>
          </button>

          <div className="gg-avatar-footer-right">
            {sourceBase64 && (
              <button
                type="button"
                className="gg-btn"
                onClick={() => void handleGenerateAvatar()}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <Loader2 size={15} className="gg-spin" aria-hidden="true" />
                ) : (
                  <Sparkles size={15} aria-hidden="true" />
                )}
                <span>
                  {generatedUrl ? "Regenerate Portrait" : "Enchant Portrait"}
                </span>
              </button>
            )}

            {generatedUrl && (
              <button
                type="button"
                className="gg-btn gg-btn-primary"
                onClick={handleSave}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Save Wizard Avatar</span>
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
