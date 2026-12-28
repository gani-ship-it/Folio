import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Camera, Crop, Trash2, Upload } from 'lucide-react';
import type { ResumePhoto } from '@/types/resume';
import type { PhotoSupport } from '@/types/template';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const CROP_CANVAS_SIZE = 320;

interface PhotoUploadCropperProps {
  photo: ResumePhoto | null;
  photoSupport: PhotoSupport;
  error?: string;
  onChange: (photo: ResumePhoto | null) => void;
}

export function PhotoUploadCropper({
  photo,
  photoSupport,
  error,
  onChange,
}: PhotoUploadCropperProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);

  // Active cropper modal state
  const [cropSourceUrl, setCropSourceUrl] = useState<string | null>(null);
  const [cropFileName, setCropFileName] = useState<string>('profile-photo.jpg');
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    if (!cropSourceUrl) {
      setLoadedImage(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      setLoadedImage(img);
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
    };
    img.onerror = () => {
      setUploadError('Could not decode the selected image. Try another PNG, JPG, or WebP file.');
      setCropSourceUrl(null);
    };
    img.src = cropSourceUrl;
  }, [cropSourceUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loadedImage) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = CROP_CANVAS_SIZE;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    const minDim = Math.min(loadedImage.width, loadedImage.height);
    const baseScale = size / minDim;
    const effectiveScale = baseScale * zoom;

    const drawW = loadedImage.width * effectiveScale;
    const drawH = loadedImage.height * effectiveScale;

    const maxShiftX = Math.max(0, (drawW - size) / 2);
    const maxShiftY = Math.max(0, (drawH - size) / 2);

    const dx = (size - drawW) / 2 + offsetX * maxShiftX;
    const dy = (size - drawH) / 2 + offsetY * maxShiftY;

    ctx.drawImage(loadedImage, dx, dy, drawW, drawH);
  }, [loadedImage, zoom, offsetX, offsetY]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError('Unsupported image format. Please choose a JPG, PNG, or WebP file.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError('Image exceeds the 2 MB maximum file size limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCropFileName(file.name);
        setCropSourceUrl(reader.result);
      }
    };
    reader.onerror = () => {
      setUploadError('Failed to read the selected file.');
    };
    reader.readAsDataURL(file);
  };

  const handleApplyCrop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const estimatedBytes = Math.round((dataUrl.length * 3) / 4);

    onChange({
      dataUrl,
      fileName: cropFileName,
      mimeType: 'image/jpeg',
      sizeBytes: estimatedBytes,
      updatedAt: new Date().toISOString(),
    });
    setCropSourceUrl(null);
  };

  const displayedError = uploadError ?? error;

  return (
    <div className="border-2 border-line bg-surface p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-ink flex items-center gap-1.5">
            <Camera className="h-3.5 w-3.5 text-brand" />
            Profile Photo ({photoSupport === 'required' ? 'Required' : 'Optional'})
          </p>
          <p className="text-xs text-ink-muted mt-0.5">
            1:1 square crop · JPG, PNG, or WebP · Max 2 MB · Stored locally in browser
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {photo?.dataUrl ? (
          <img
            src={photo.dataUrl}
            alt="Cropped resume profile"
            className="h-20 w-20 object-cover border-2 border-line bg-white shrink-0"
          />
        ) : (
          <div className="h-20 w-20 border-2 border-dashed border-line bg-surface-elevated flex items-center justify-center text-ink-muted shrink-0">
            <Camera className="h-6 w-6" />
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Upload profile photo"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            {photo ? 'Replace photo' : 'Upload photo'}
          </Button>
          {photo && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setConfirmRemoveOpen(true)}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </Button>
          )}
        </div>
      </div>

      {displayedError && (
        <p role="alert" className="text-xs font-semibold text-[#C62828] dark:text-[#FF8A80]">
          {displayedError}
        </p>
      )}

      {/* 1:1 Square Crop Modal */}
      <Modal
        open={Boolean(cropSourceUrl)}
        onClose={() => setCropSourceUrl(null)}
        title="Crop Profile Photo (1:1)"
        subtitle="Adjust zoom and alignment to fit the square resume photo frame."
        maxWidthClass="max-w-lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCropSourceUrl(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleApplyCrop}>
              <Crop className="h-4 w-4" />
              Save 1:1 crop
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={CROP_CANVAS_SIZE}
              height={CROP_CANVAS_SIZE}
              className="w-64 h-64 border-2 border-line bg-white brutal-shadow-sm"
            />
          </div>

          <div className="space-y-3 bg-surface-elevated border-2 border-line p-4">
            <label className="block space-y-1">
              <span className="flex justify-between text-xs font-extrabold uppercase tracking-wider text-ink">
                <span>Zoom</span>
                <span>{zoom.toFixed(2)}×</span>
              </span>
              <input
                type="range"
                min={1}
                max={2.5}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-[#168653] cursor-pointer"
              />
            </label>

            <label className="block space-y-1">
              <span className="flex justify-between text-xs font-extrabold uppercase tracking-wider text-ink">
                <span>Horizontal Pan</span>
                <span>{Math.round(offsetX * 100)}%</span>
              </span>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={offsetX}
                onChange={(e) => setOffsetX(Number(e.target.value))}
                className="w-full accent-[#168653] cursor-pointer"
              />
            </label>

            <label className="block space-y-1">
              <span className="flex justify-between text-xs font-extrabold uppercase tracking-wider text-ink">
                <span>Vertical Pan</span>
                <span>{Math.round(offsetY * 100)}%</span>
              </span>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={offsetY}
                onChange={(e) => setOffsetY(Number(e.target.value))}
                className="w-full accent-[#168653] cursor-pointer"
              />
            </label>
          </div>
        </div>
      </Modal>

      {/* Removal confirmation */}
      <Modal
        open={confirmRemoveOpen}
        onClose={() => setConfirmRemoveOpen(false)}
        title="Remove Profile Photo?"
        subtitle="This removes the uploaded photo from your local draft."
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmRemoveOpen(false)}>
              Keep photo
            </Button>
            <Button
              variant="ink"
              onClick={() => {
                onChange(null);
                setConfirmRemoveOpen(false);
              }}
            >
              Remove photo
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink">
          You can upload another image at any time while editing a photo-enabled template.
        </p>
      </Modal>
    </div>
  );
}
