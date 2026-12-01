import React, { useRef, useState } from 'react';
import {
  Upload,
  ImagePlus,
  Link2,
  Trash2,
  Star,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Loader2,
  Images,
  AlertCircle,
} from 'lucide-react';
import { propertyApi } from '../services/propertyApi';
import { resolveMediaUrl } from '../../../utils/mediaUrl';
import { Button } from '../../../components/ui/Button';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_BATCH_FILES = 10;
const MAX_BATCH_SIZE_BYTES = 50 * 1024 * 1024;

interface RoomImageManagerProps {
  coverImageUrl: string;
  onCoverChange: (url: string) => void;
  galleryImages?: string[];
  onGalleryChange?: (images: string[]) => void;
  onUploadingChange: (uploading: boolean) => void;
  showGallery?: boolean;
  /** Ảnh kế thừa từ Loại phòng cha (dùng cho Phòng vật lý khi chưa đặt ảnh riêng) */
  fallbackCoverUrl?: string;
  fallbackLabel?: string;
  coverLabel?: string;
  disabled?: boolean;
}

function extractApiError(error: unknown, fallback: string): string {
  if (error && typeof error === 'object') {
    const maybeResp = (error as { response?: { data?: { message?: string } } }).response;
    if (maybeResp?.data?.message) return maybeResp.data.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function validateFileClient(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return `Tệp "${file.name}" không đúng định dạng ảnh (chỉ hỗ trợ JPG, PNG, WEBP, GIF).`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `Tệp "${file.name}" vượt quá 10 MB.`;
  }
  return null;
}

export const RoomImageManager: React.FC<RoomImageManagerProps> = ({
  coverImageUrl,
  onCoverChange,
  galleryImages = [],
  onGalleryChange,
  onUploadingChange,
  showGallery = true,
  fallbackCoverUrl,
  fallbackLabel = 'Đang kế thừa ảnh từ Loại phòng cha',
  coverLabel = 'Ảnh đại diện phòng',
  disabled = false,
}) => {
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [uploadTarget, setUploadTarget] = useState<'cover' | 'gallery' | null>(null);
  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const [galleryUrlDraft, setGalleryUrlDraft] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [coverBrokenUrl, setCoverBrokenUrl] = useState('');

  const trimmedCover = coverImageUrl.trim();
  const displayCoverRaw = trimmedCover || fallbackCoverUrl?.trim() || '';
  const displayCoverSrc = resolveMediaUrl(displayCoverRaw);
  const isUsingFallback = !trimmedCover && Boolean(fallbackCoverUrl?.trim());
  const editingDisabled = disabled || uploadTarget !== null;
  const isUploadingCover = uploadTarget === 'cover';
  const isUploadingGallery = uploadTarget === 'gallery';

  const setUpload = (target: typeof uploadTarget) => {
    setUploadTarget(target);
    onUploadingChange(target !== null);
  };

  const handleUploadCoverFile = async (file: File | undefined) => {
    if (!file || editingDisabled) return;
    const validationError = validateFileClient(file);
    if (validationError) {
      setUploadError(validationError);
      return;
    }

    setUploadError('');
    setUpload('cover');
    try {
      const res = await propertyApi.uploadRoomImage(file);
      if (!res.success || !res.data?.url) {
        throw new Error(res.message || 'Không thể tải ảnh đại diện lên máy chủ.');
      }
      onCoverChange(res.data.url);
      setCoverBrokenUrl('');
    } catch (err) {
      setUploadError(extractApiError(err, 'Tải ảnh đại diện thất bại. Vui lòng thử lại.'));
    } finally {
      setUpload(null);
    }
  };

  const handleUploadGalleryFiles = async (files: File[]) => {
    if (!onGalleryChange || editingDisabled) return;
    if (files.length === 0) return;

    if (files.length > MAX_BATCH_FILES) {
      setUploadError(`Chỉ có thể tải lên tối đa ${MAX_BATCH_FILES} ảnh mỗi lần.`);
      return;
    }

    for (const file of files) {
      const err = validateFileClient(file);
      if (err) {
        setUploadError(err);
        return;
      }
    }
    if (files.reduce((total, file) => total + file.size, 0) > MAX_BATCH_SIZE_BYTES) {
      setUploadError('Tổng dung lượng ảnh không được vượt quá 50 MB mỗi lần tải.');
      return;
    }

    setUploadError('');
    setUpload('gallery');
    try {
      let uploadedUrls: string[] = [];
      if (files.length === 1) {
        const res = await propertyApi.uploadRoomImage(files[0]);
        if (!res.success || !res.data?.url) {
          throw new Error(res.message || 'Không thể tải ảnh lên máy chủ.');
        }
        uploadedUrls = [res.data.url];
      } else {
        const res = await propertyApi.uploadRoomImagesBatch(files);
        if (!res.success || !Array.isArray(res.data)) {
          throw new Error(res.message || 'Không thể tải danh sách ảnh lên máy chủ.');
        }
        uploadedUrls = res.data.map((item) => item.url).filter(Boolean);
      }

      const merged = Array.from(new Set([...galleryImages, ...uploadedUrls]));
      onGalleryChange(merged);

      // Nếu chưa có ảnh đại diện và không có ảnh kế thừa, tự chọn ảnh đầu tiên làm ảnh đại diện
      if (!trimmedCover && !fallbackCoverUrl && uploadedUrls[0]) {
        onCoverChange(uploadedUrls[0]);
      }
    } catch (err) {
      setUploadError(extractApiError(err, 'Tải thư viện ảnh thất bại. Vui lòng thử lại.'));
    } finally {
      setUpload(null);
    }
  };

  const handleAddGalleryUrl = () => {
    if (!onGalleryChange) return;
    const cleaned = galleryUrlDraft.trim();
    if (!cleaned) return;
    if (cleaned.length > 500) {
      setUploadError('Đường dẫn ảnh không được vượt quá 500 ký tự.');
      return;
    }
    setUploadError('');
    if (!galleryImages.includes(cleaned)) {
      onGalleryChange([...galleryImages, cleaned]);
    }
    setGalleryUrlDraft('');
  };

  const handleRemoveGalleryAt = (index: number) => {
    if (!onGalleryChange) return;
    onGalleryChange(galleryImages.filter((_, i) => i !== index));
  };

  const handleMoveGallery = (index: number, direction: -1 | 1) => {
    if (!onGalleryChange) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= galleryImages.length) return;
    const next = [...galleryImages];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    onGalleryChange(next);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4">
      {/* 1. ẢNH ĐẠI DIỆN (COVER) */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <ImagePlus className="w-4 h-4 text-blue-600" />
            {coverLabel}
          </label>
          <div className="flex items-center gap-1.5">
            <input
              ref={coverInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              disabled={editingDisabled}
              onChange={(e) => {
                const file = e.currentTarget.files?.[0];
                e.currentTarget.value = '';
                void handleUploadCoverFile(file);
              }}
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={editingDisabled}
              onClick={() => coverInputRef.current?.click()}
              className="h-8 px-2.5 text-xs font-bold"
            >
              {isUploadingCover ? (
                <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5 mr-1" />
              )}
              {trimmedCover ? 'Đổi ảnh từ máy' : 'Tải ảnh từ máy'}
            </Button>
            {trimmedCover && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={editingDisabled}
                onClick={() => {
                  onCoverChange('');
                  setCoverBrokenUrl('');
                }}
                className="h-8 px-2.5 text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
                title={fallbackCoverUrl ? 'Xóa ảnh riêng để quay lại dùng ảnh Loại phòng' : 'Xóa ảnh đại diện'}
              >
                {fallbackCoverUrl ? (
                  <>
                    <RotateCcw className="w-3.5 h-3.5 mr-1" /> Dùng ảnh Loại phòng
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5 mr-1" /> Xóa ảnh
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {/* Khung xem trước & kéo thả ảnh đại diện */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!editingDisabled) setIsDraggingCover(true);
          }}
          onDragLeave={() => setIsDraggingCover(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingCover(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) void handleUploadCoverFile(dropped);
          }}
          className={`relative rounded-xl overflow-hidden border-2 border-dashed transition-colors ${
            isDraggingCover
              ? 'border-blue-500 bg-blue-50/70'
              : 'border-slate-300 bg-white'
          }`}
        >
          {displayCoverSrc && coverBrokenUrl !== displayCoverSrc ? (
            <div className="relative h-44 w-full bg-slate-900">
              <img
                src={displayCoverSrc}
                alt="Xem trước ảnh đại diện"
                onError={() => setCoverBrokenUrl(displayCoverSrc)}
                className="h-full w-full object-cover"
              />
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                {isUsingFallback ? (
                  <span className="px-2.5 py-1 rounded-full bg-amber-950/80 backdrop-blur-xs text-amber-200 text-[11px] font-bold border border-amber-400/30">
                    {fallbackLabel}
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-950/80 backdrop-blur-xs text-emerald-200 text-[11px] font-bold border border-emerald-400/30">
                    Ảnh đại diện riêng
                  </span>
                )}
              </div>
              {isUploadingCover && (
                <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center text-white text-xs font-bold gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Đang tải ảnh lên...
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              disabled={editingDisabled}
              onClick={() => coverInputRef.current?.click()}
              className="w-full h-36 flex flex-col items-center justify-center gap-1.5 text-slate-500 hover:text-blue-600 transition-colors cursor-pointer px-4 text-center"
            >
              {isUploadingCover ? (
                <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
              ) : (
                <Upload className="w-7 h-7 text-slate-400" />
              )}
              <span className="text-xs font-bold">
                {isUploadingCover
                  ? 'Đang tải ảnh lên máy chủ...'
                  : 'Kéo thả ảnh vào đây hoặc bấm để chọn tệp từ máy tính'}
              </span>
              <span className="text-[11px] text-slate-400">
                Hỗ trợ JPG, PNG, WEBP, GIF, tối đa 10 MB mỗi ảnh
              </span>
            </button>
          )}
        </div>

        {/* Ô dán link URL trực tiếp */}
        <div className="relative">
          <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={coverImageUrl}
            disabled={editingDisabled}
            maxLength={500}
            onChange={(e) => {
              onCoverChange(e.target.value);
              setCoverBrokenUrl('');
            }}
            placeholder="Hoặc dán đường dẫn ảnh URL (https://... hoặc /hotelhub/uploads/rooms/...)"
            className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* 2. THƯ VIỆN NHIỀU ẢNH (GALLERY) */}
      {showGallery && onGalleryChange && (
        <div className="space-y-2.5 pt-3 border-t border-slate-200/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Images className="w-4 h-4 text-indigo-600" />
              Thư viện ảnh (Gallery)
              <span className="text-[11px] font-semibold text-slate-500">
                ({galleryImages.length} ảnh)
              </span>
            </label>
            <div>
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                className="hidden"
                disabled={editingDisabled}
                onChange={(e) => {
                  const files = Array.from(e.currentTarget.files ?? []);
                  e.currentTarget.value = '';
                  void handleUploadGalleryFiles(files);
                }}
              />
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={editingDisabled}
                onClick={() => galleryInputRef.current?.click()}
                className="h-8 px-2.5 text-xs font-bold"
              >
                {isUploadingGallery ? (
                  <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5 mr-1" />
                )}
                {isUploadingGallery ? 'Đang tải ảnh lên...' : 'Tải nhiều ảnh từ máy'}
              </Button>
            </div>
          </div>
          <p className="text-[11px] text-slate-500">Tối đa 10 ảnh và 50 MB mỗi lần tải</p>

          {/* Thêm nhanh URL vào thư viện */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={galleryUrlDraft}
                disabled={editingDisabled}
                maxLength={500}
                onChange={(e) => setGalleryUrlDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddGalleryUrl();
                  }
                }}
                placeholder="Dán link ảnh URL để thêm vào thư viện..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={editingDisabled || !galleryUrlDraft.trim()}
              onClick={handleAddGalleryUrl}
              className="h-8.5 px-3 text-xs font-bold shrink-0"
            >
              + Thêm link
            </Button>
          </div>

          {/* Lưới ảnh trong thư viện */}
          {galleryImages.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {galleryImages.map((imgUrl, index) => {
                const resolved = resolveMediaUrl(imgUrl);
                const isCurrentCover = trimmedCover === imgUrl;
                return (
                  <div
                    key={`${imgUrl}-${index}`}
                    className={`group relative rounded-xl overflow-hidden border bg-white ${
                      isCurrentCover ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="h-24 w-full bg-slate-100">
                      <img
                        src={resolved}
                        alt={`Ảnh thư viện ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {isCurrentCover && (
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold">
                        Ảnh đại diện
                      </span>
                    )}
                    <div className="p-1.5 flex items-center justify-between gap-1 bg-white border-t border-slate-100">
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={editingDisabled || index === 0}
                          onClick={() => handleMoveGallery(index, -1)}
                          className="p-1 rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30 cursor-pointer"
                          title="Di chuyển sang trái"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={editingDisabled || index === galleryImages.length - 1}
                          onClick={() => handleMoveGallery(index, 1)}
                          className="p-1 rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30 cursor-pointer"
                          title="Di chuyển sang phải"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={editingDisabled || isCurrentCover}
                          onClick={() => onCoverChange(imgUrl)}
                          className={`p-1 rounded hover:bg-amber-50 cursor-pointer ${
                            isCurrentCover ? 'text-amber-500' : 'text-slate-500 hover:text-amber-600'
                          }`}
                          title="Đặt làm ảnh đại diện"
                        >
                          <Star className={`w-3.5 h-3.5 ${isCurrentCover ? 'fill-amber-400' : ''}`} />
                        </button>
                        <button
                          type="button"
                          disabled={editingDisabled}
                          onClick={() => handleRemoveGalleryAt(index)}
                          className="p-1 rounded hover:bg-rose-50 text-slate-500 hover:text-rose-600 cursor-pointer"
                          title="Xóa khỏi thư viện"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-[11px] text-slate-400 italic">
              Chưa có ảnh nào trong thư viện. Bạn có thể chọn nhiều ảnh từ máy hoặc dán link URL để khách xem thêm góc chụp.
            </p>
          )}
        </div>
      )}

      {uploadError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-xs font-semibold text-rose-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{uploadError}</span>
        </div>
      )}
    </div>
  );
};
