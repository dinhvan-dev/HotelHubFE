import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  BedDouble,
  Calendar,
  Check,
  ChevronRight,
  DoorOpen,
  Eye,
  Images,
  Layers,
  Maximize,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { RoomGalleryViewer } from '../features/property/components/RoomGalleryViewer';
import { propertyApi } from '../features/property/services/propertyApi';
import type { PublicRoomShowcaseResponse } from '../features/property/types/room.types';
import { isWholeUnit, lodgingKindLabel } from '../features/property/constants/lodging';
import { bookingApi } from '../features/booking/services/bookingApi';
import { MAX_ADULTS_PER_UNIT, MAX_CHILDREN_PER_UNIT, parseGuestCount } from '../features/booking/roomSelection';
import { nextStayDay, validStay } from '../features/booking/stayDates';
import { useDocumentTitle } from '../hooks';
import { useBookingStore } from '../stores';
import {
  ROOM_VIEW_BADGE_STYLES,
  ROOM_VIEW_LABELS,
  compareRoomFloors,
  compareRoomNumbersNatural,
  formatRoomFloor,
  formatRoomViewLabel,
  type RoomViewType,
} from '../constants/roomView';
import { formatCurrency } from '../utils/formatCurrency';
import { calculateNights, formatDate, getTodayString } from '../utils/formatDate';
import { collectUniqueImages, resolveMediaUrl } from '../utils/mediaUrl';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function RoomDetailPage() {
  const { roomTypeId: rawIdentifier = '' } = useParams<{ roomTypeId: string }>();
  const identifier = rawIdentifier.trim();
  const isUuid = UUID_REGEX.test(identifier);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const currentDraft = useBookingStore((state) => state.currentDraft);
  const setDraft = useBookingStore((state) => state.setDraft);

  const gallerySectionRef = useRef<HTMLDivElement>(null);
  const roomsSectionRef = useRef<HTMLElement>(null);

  // undefined = theo query ?room=... nếu có; null = người dùng chủ động xem ảnh đại diện loại phòng; string = phòng đã chọn
  const [selectedRoomId, setSelectedRoomId] = useState<string | null | undefined>(undefined);
  const [activeViewFilter, setActiveViewFilter] = useState<RoomViewType | 'ALL'>('ALL');

  const fromSource = searchParams.get('from');
  const queryCheckIn = searchParams.get('checkIn') ?? '';
  const queryCheckOut = searchParams.get('checkOut') ?? '';
  const adultsParam = searchParams.get('adults');
  const childrenParam = searchParams.get('children');
  const initialRoomParam = searchParams.get('room');

  const hasExplicitStay = validStay(queryCheckIn, queryCheckOut);
  const today = getTodayString();
  const effectiveCheckIn = hasExplicitStay
    ? queryCheckIn
    : validStay(currentDraft?.checkInDate ?? '', currentDraft?.checkOutDate ?? '')
    ? currentDraft!.checkInDate!
    : today;
  const effectiveCheckOut = hasExplicitStay
    ? queryCheckOut
    : validStay(currentDraft?.checkInDate ?? '', currentDraft?.checkOutDate ?? '')
    ? currentDraft!.checkOutDate!
    : nextStayDay(today);

  const nights = calculateNights(effectiveCheckIn, effectiveCheckOut);
  const adults = parseGuestCount(adultsParam, 1, MAX_ADULTS_PER_UNIT, 2);
  const children = parseGuestCount(childrenParam, 0, MAX_CHILDREN_PER_UNIT, 0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [identifier]);

  const roomTypeQuery = useQuery({
    queryKey: ['roomTypeDetails', identifier],
    enabled: Boolean(identifier),
    staleTime: 60_000,
    queryFn: async () => {
      const response = isUuid
        ? await propertyApi.getRoomTypeById(identifier)
        : await propertyApi.getRoomTypeByCode(identifier);
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Không tìm thấy thông tin loại phòng.');
      }
      return response.data;
    },
  });

  const detail = roomTypeQuery.data;
  const resolvedRoomTypeId = detail?.id || detail?.roomTypeId || (isUuid ? identifier : undefined);

  useDocumentTitle(
    detail ? `${detail.name} | HotelHub Resort & Spa` : 'Chi tiết phòng | HotelHub Resort & Spa'
  );

  const roomsQuery = useQuery({
    queryKey: ['publicRoomTypeRooms', resolvedRoomTypeId],
    enabled: Boolean(resolvedRoomTypeId),
    staleTime: 60_000,
    queryFn: async ({ signal }) => {
      const response = await propertyApi.getPublicRoomsByRoomType(
        resolvedRoomTypeId!,
        undefined,
        { signal }
      );
      if (!response.success) throw new Error(response.message);
      return response.data ?? [];
    },
  });

  const availabilityQuery = useQuery({
    queryKey: ['availability', effectiveCheckIn, effectiveCheckOut],
    enabled: Boolean(resolvedRoomTypeId),
    staleTime: 30_000,
    queryFn: async ({ signal }) => {
      const response = await bookingApi.checkAvailability(
        effectiveCheckIn,
        effectiveCheckOut,
        undefined,
        { signal }
      );
      if (!response.success) throw new Error(response.message);
      return response.data ?? [];
    },
  });

  const roomTypeAvailability = useMemo(
    () => availabilityQuery.data?.find((r) => r.roomTypeId === resolvedRoomTypeId),
    [availabilityQuery.data, resolvedRoomTypeId]
  );

  const availabilityByRoomId = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const opt of roomTypeAvailability?.availableRooms ?? []) {
      map.set(opt.roomId, opt.available);
    }
    return map;
  }, [roomTypeAvailability]);

  const allRooms = useMemo(
    () =>
      [...(roomsQuery.data ?? [])].sort((a, b) =>
        compareRoomFloors(a.floor, b.floor) || compareRoomNumbersNatural(a.roomNumber, b.roomNumber)
      ),
    [roomsQuery.data]
  );

  const availableViews = useMemo(() => {
    const counts = new Map<RoomViewType, number>();
    for (const room of allRooms) {
      if (room.viewType) {
        counts.set(room.viewType, (counts.get(room.viewType) || 0) + 1);
      }
    }
    return Array.from(counts.entries());
  }, [allRooms]);

  const filteredRooms = useMemo(
    () =>
      activeViewFilter === 'ALL'
        ? allRooms
        : allRooms.filter((room) => room.viewType === activeViewFilter),
    [allRooms, activeViewFilter]
  );

  const groupedByFloor = useMemo(() => {
    const map = new Map<number | null, PublicRoomShowcaseResponse[]>();
    for (const room of filteredRooms) {
      const list = map.get(room.floor);
      if (list) list.push(room);
      else map.set(room.floor, [room]);
    }
    return Array.from(map.entries()).sort(([a], [b]) => compareRoomFloors(a, b));
  }, [filteredRooms]);

  const effectiveSelectedRoom = useMemo(() => {
    if (selectedRoomId === null) return null;
    if (typeof selectedRoomId === 'string') {
      return allRooms.find((r) => (r.id || r.roomId) === selectedRoomId) || null;
    }
    if (initialRoomParam) {
      return (
        allRooms.find(
          (r) =>
            r.id === initialRoomParam ||
            r.roomId === initialRoomParam ||
            r.roomNumber.toLowerCase() === initialRoomParam.toLowerCase()
        ) || null
      );
    }
    return null;
  }, [allRooms, selectedRoomId, initialRoomParam]);

  const isRoomAvailable = (roomId: string): boolean | undefined => {
    if (!availabilityQuery.isSuccess) return undefined;
    return availabilityByRoomId.get(roomId) === true;
  };

  const buildBookingUrl = (includeRoomType: boolean, physicalRoomId?: string) => {
    const params = new URLSearchParams();
    if (includeRoomType && resolvedRoomTypeId) {
      params.set('roomTypeId', resolvedRoomTypeId);
    }
    if (physicalRoomId) {
      params.set('roomId', physicalRoomId);
    }
    params.set('checkIn', effectiveCheckIn);
    params.set('checkOut', effectiveCheckOut);
    for (const key of ['checkInTime', 'checkOutTime', 'bed']) {
      const value = searchParams.get(key);
      if (value) params.set(key, value);
    }
    if (adultsParam) params.set('adults', String(adults));
    if (childrenParam) params.set('children', String(children));
    const kind = includeRoomType ? detail?.lodgingKind : searchParams.get('lodgingKind');
    if (kind != null) params.set('lodgingKind', kind);
    if (!includeRoomType && fromSource === 'booking') {
      for (const key of ['roomCategoryId', 'viewType', 'maxPrice', 'keyword']) {
        const value = searchParams.get(key);
        if (value) params.set(key, value);
      }
    }
    const qs = params.toString();
    return qs ? `/booking?${qs}` : '/booking';
  };

  const backLinkTo = fromSource === 'booking' ? buildBookingUrl(false) : '/rooms';
  const backLinkLabel =
    fromSource === 'booking' ? 'Quay lại chọn phòng đặt' : 'Quay lại danh mục phòng';

  const handleSelectRoomCard = (room: PublicRoomShowcaseResponse) => {
    const targetId = room.id || room.roomId;
    const isCurrentlySelected = effectiveSelectedRoom?.id === room.id;
    setSelectedRoomId(isCurrentlySelected ? null : targetId);
    if (!isCurrentlySelected) {
      gallerySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBookRoomType = () => {
    navigate(buildBookingUrl(true));
  };

  const handleBookExactRoom = (chosenRoom: PublicRoomShowcaseResponse) => {
    setDraft({
      floorPreference: 'ANY',
      viewPreference: undefined,
    });
    navigate(buildBookingUrl(true, chosenRoom.id || chosenRoom.roomId));
  };

  if (roomTypeQuery.isPending) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[var(--bg-secondary)]">
        <LoadingSpinner size="lg" text="Đang tải thông tin chi tiết phòng..." />
      </div>
    );
  }

  if (roomTypeQuery.isError || !detail) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[var(--bg-secondary)] py-16">
        <div className="site-container max-w-xl text-center bg-white rounded-2xl border border-[var(--border-color)] p-8 space-y-4">
          <h1
            className="text-2xl font-medium text-slate-900"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Không tải được thông tin phòng
          </h1>
          <p className="text-sm text-slate-600">
            Loại phòng bạn tìm có thể đã ngừng mở bán hoặc đường dẫn không hợp lệ.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => roomTypeQuery.refetch()}>
              Thử lại
            </Button>
            <Link to={backLinkTo} className="ds-button ds-button--primary">
              <ArrowLeft size={16} aria-hidden="true" /> {backLinkLabel}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const fallbackCoverImage = detail.coverImageUrl || detail.imageUrl;
  const wholeUnit = isWholeUnit(detail.lodgingKind);
  const unitNoun = wholeUnit ? 'căn' : 'phòng';
  const unitLabel = lodgingKindLabel(detail.lodgingKind);
  const overviewImages = collectUniqueImages(fallbackCoverImage, detail.galleryImages);
  const activeImages = effectiveSelectedRoom
    ? effectiveSelectedRoom.galleryImages && effectiveSelectedRoom.galleryImages.length > 0
      ? effectiveSelectedRoom.galleryImages
      : collectUniqueImages(effectiveSelectedRoom.coverImageUrl, null, fallbackCoverImage)
    : overviewImages;

  const defaultViewLabel = formatRoomViewLabel(detail.viewType);
  const selectedViewLabel = effectiveSelectedRoom
    ? formatRoomViewLabel(effectiveSelectedRoom.viewType)
    : undefined;
  const selectedRoomAvailability = effectiveSelectedRoom
    ? isRoomAvailable(effectiveSelectedRoom.id || effectiveSelectedRoom.roomId)
    : undefined;

  const activeBadgeText = effectiveSelectedRoom
    ? `${unitLabel} ${effectiveSelectedRoom.roomNumber} · ${formatRoomFloor(effectiveSelectedRoom.floor)}${
        selectedViewLabel ? ` · ${selectedViewLabel}` : ''
      }${effectiveSelectedRoom.hasCustomImages ? ' · Ảnh thực tế' : ''}`
    : `Ảnh đại diện ${detail.name}`;

  const floorSummary =
    allRooms.length > 0
      ? Array.from(new Set(allRooms.map((r) => r.floor)))
          .sort(compareRoomFloors)
          .map(formatRoomFloor)
          .join(', ')
      : null;

  return (
    <div className="bg-white">
      {/* 1. Header & Breadcrumb Band */}
      <section className="bg-[var(--bg-secondary)] border-b border-[var(--border-color)] py-6 sm:py-8">
        <div className="site-container space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to={backLinkTo}
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-primary-hover)] hover:underline underline-offset-4"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              {backLinkLabel}
            </Link>

            <nav aria-label="Đường dẫn" className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
              <Link to="/" className="hover:text-slate-800 hover:underline">
                Trang chủ
              </Link>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <Link to="/rooms" className="hover:text-slate-800 hover:underline">
                Hạng phòng
              </Link>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-medium text-slate-800">{detail.name}</span>
            </nav>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {detail.roomCategoryName && (
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--color-primary)] text-white text-xs font-semibold">
                  Hạng {detail.roomCategoryName}
                </span>
              )}
              {detail.viewType && defaultViewLabel && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold ${
                    ROOM_VIEW_BADGE_STYLES[detail.viewType]
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  {defaultViewLabel}
                </span>
              )}
              {detail.code && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white border border-[var(--border-color)] text-xs font-mono font-semibold text-slate-600">
                  {detail.code}
                </span>
              )}
            </div>

            <h1
              className="text-3xl sm:text-4xl font-medium text-slate-900 leading-tight"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {detail.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
              {detail.sizeM2 ? (
                <span className="inline-flex items-center gap-1.5">
                  <Maximize className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />
                  {detail.sizeM2} m²
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />
                Sức chứa cơ bản {detail.maxOccupancy} khách
              </span>
              {detail.bedConfiguration && (
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />
                  {detail.bedConfiguration}
                </span>
              )}
              {allRooms.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    roomsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="inline-flex items-center gap-1.5 text-[var(--color-primary-hover)] font-medium hover:underline cursor-pointer"
                >
                  <Layers className="w-4 h-4" aria-hidden="true" />
                  {allRooms.length} phòng thực tế{floorSummary ? ` (${floorSummary})` : ''}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Main Editorial 2-Column Content: Large Gallery + Sticky Booking Sidebar */}
      <section className="site-container py-8 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(340px,1fr)] gap-8 items-start">
          {/* Left column: Gallery + Description + Amenities */}
          <div className="space-y-8 min-w-0">
            <div ref={gallerySectionRef} className="scroll-mt-24 space-y-4">
              <RoomGalleryViewer
                key={effectiveSelectedRoom ? effectiveSelectedRoom.id : 'overview'}
                images={activeImages}
                alt={
                  effectiveSelectedRoom
                    ? `${unitLabel} ${effectiveSelectedRoom.roomNumber} - ${detail.name}`
                    : detail.name
                }
                badgeText={activeBadgeText}
                heightClass="h-72 sm:h-[430px]"
              />

              {effectiveSelectedRoom && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/75 px-4 py-3.5">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-900 text-white font-mono font-bold">
                        {unitLabel} {effectiveSelectedRoom.roomNumber}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 font-semibold text-slate-700">
                        {formatRoomFloor(effectiveSelectedRoom.floor)}
                      </span>
                      {effectiveSelectedRoom.viewType && (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border font-bold ${
                            ROOM_VIEW_BADGE_STYLES[effectiveSelectedRoom.viewType]
                          }`}
                        >
                          <Eye className="w-3 h-3" aria-hidden="true" />
                          {ROOM_VIEW_LABELS[effectiveSelectedRoom.viewType]}
                        </span>
                      )}
                      {selectedRoomAvailability === true && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                          <Check className="w-3 h-3" aria-hidden="true" /> Còn trống
                        </span>
                      )}
                      {selectedRoomAvailability === false && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold">
                          <AlertCircle className="w-3 h-3" aria-hidden="true" /> Đã có khách đặt
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600">
                      {effectiveSelectedRoom.hasCustomImages
                        ? `Đang xem ${activeImages.length} ảnh thực tế riêng của phòng ${effectiveSelectedRoom.roomNumber}.`
                        : `${unitLabel} ${effectiveSelectedRoom.roomNumber} đang dùng ảnh đại diện của loại chỗ ở.`}
                    </p>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedRoomId(null)}
                    className="text-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                    Về ảnh đại diện loại phòng
                  </Button>
                </div>
              )}
            </div>

            {/* Description */}
            <article className="rounded-2xl border border-[var(--border-color)] bg-white p-6 space-y-3">
              <h2
                className="text-xl font-medium text-slate-900"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Giới thiệu không gian phòng
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed whitespace-pre-line">
                {detail.description ||
                  'Không gian nghỉ dưỡng thoáng đãng, thiết kế ấm cúng và đầy đủ tiện nghi tiêu chuẩn tại HotelHub Resort & Spa.'}
              </p>
            </article>

            {/* Amenities */}
            {detail.amenities && detail.amenities.length > 0 && (
              <article className="rounded-2xl border border-[var(--border-color)] bg-white p-6 space-y-4">
                <h2
                  className="text-xl font-medium text-slate-900"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Tiện nghi &amp; dịch vụ trong phòng
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {detail.amenities.map((amenity) => (
                    <li
                      key={amenity}
                      className="flex items-center gap-2.5 rounded-xl bg-[var(--bg-secondary)] px-3.5 py-2.5 text-sm text-slate-700 border border-[var(--border-color)]/70"
                    >
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>{amenity}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )}
          </div>

          {/* Right column: Sticky Booking & Specifications Card */}
          <aside className="lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[var(--border-color)] bg-white p-6 shadow-xs space-y-5">
              {/* Price */}
              <div className="border-b border-[var(--border-color)] pb-4">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Giá trực tiếp từ
                </p>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-3xl font-bold text-[var(--color-primary-hover)] tabular-nums">
                    {formatCurrency(detail.basePrice || 0)}
                  </span>
                  <span className="text-sm text-slate-500">{isWholeUnit(detail.lodgingKind) ? '/ căn / đêm' : '/ đêm'}</span>
                </div>
              </div>

              {/* Stay Context */}
              <div className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3.5 text-xs space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-800">
                    <Calendar className="w-3.5 h-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                    Lịch lưu trú kiểm tra
                  </span>
                  {roomTypeAvailability && (
                    <span
                      className={`font-bold ${
                        roomTypeAvailability.availableCount > 0 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {roomTypeAvailability.availableCount > 0
                        ? `Còn ${roomTypeAvailability.availableCount} ${unitNoun} trống`
                        : `Hết ${unitNoun}`}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 text-slate-700">
                  <span>
                    {formatDate(effectiveCheckIn)} → {formatDate(effectiveCheckOut)}
                  </span>
                  <span className="font-semibold">{nights} đêm</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-slate-600">
                  <span>
                    {adults} người lớn{children > 0 ? `, ${children} trẻ em` : ''}
                  </span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    ≈ {formatCurrency((detail.basePrice || 0) * nights)}
                  </span>
                </div>
              </div>

              {/* Room Specifications */}
              <dl className="divide-y divide-slate-100 text-sm">
                {detail.roomCategoryName && (
                  <div className="py-2 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Hạng phòng</dt>
                    <dd className="font-semibold text-slate-900 text-right">
                      {detail.roomCategoryName}
                    </dd>
                  </div>
                )}
                {isWholeUnit(detail.lodgingKind) && (
                  <div className="py-2 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Hình thức lưu trú</dt>
                    <dd className="font-semibold text-slate-900 text-right">
                      {lodgingKindLabel(detail.lodgingKind)} nguyên căn · {detail.bedroomCount ?? 1} phòng ngủ
                    </dd>
                  </div>
                )}
                {detail.sizeM2 ? (
                  <div className="py-2 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Diện tích</dt>
                    <dd className="font-semibold text-slate-900 text-right">{detail.sizeM2} m²</dd>
                  </div>
                ) : null}
                {detail.bedConfiguration && (
                  <div className="py-2 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Kiểu giường</dt>
                    <dd className="font-semibold text-slate-900 text-right">
                      {detail.bedConfiguration}
                    </dd>
                  </div>
                )}
                <div className="py-2 flex items-center justify-between gap-4">
                  <dt className="text-slate-500">Sức chứa tiêu chuẩn</dt>
                  <dd className="font-semibold text-slate-900 text-right">
                    {detail.maxOccupancy} khách
                  </dd>
                </div>
                {(detail.extraAdultsAllowed || detail.extraChildrenAllowed) ? (
                  <div className="py-2 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Khách thêm tối đa</dt>
                    <dd className="font-semibold text-slate-900 text-right">
                      {[
                        detail.extraAdultsAllowed ? `${detail.extraAdultsAllowed} người lớn` : '',
                        detail.extraChildrenAllowed ? `${detail.extraChildrenAllowed} trẻ em` : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </dd>
                  </div>
                ) : null}
                {defaultViewLabel && (
                  <div className="py-2 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Hướng nhìn chuẩn</dt>
                    <dd className="font-semibold text-slate-900 text-right">{defaultViewLabel}</dd>
                  </div>
                )}
              </dl>

              {/* Selected Physical Room Callout */}
              {effectiveSelectedRoom && (
                <div
                  className={`rounded-xl border p-3.5 space-y-1.5 ${
                    selectedRoomAvailability === false
                      ? 'border-rose-200 bg-rose-50/75'
                      : 'border-blue-300 bg-blue-50/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 inline-flex items-center gap-1.5">
                      <DoorOpen className="w-3.5 h-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                      Đang chọn {unitLabel} {effectiveSelectedRoom.roomNumber}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-600">
                      {formatRoomFloor(effectiveSelectedRoom.floor)}
                    </span>
                  </div>
                  {selectedRoomAvailability === false ? (
                    <p className="text-xs text-rose-700 leading-relaxed">
                      {unitLabel} {effectiveSelectedRoom.roomNumber} không còn trống trong khoảng{' '}
                      <strong>
                        {formatDate(effectiveCheckIn)} – {formatDate(effectiveCheckOut)}
                      </strong>
                      . Hãy chọn một số phòng còn trống khác bên dưới hoặc đổi ngày lưu trú.
                    </p>
                  ) : (
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Bạn sẽ được giữ đúng <strong>{unitLabel} {effectiveSelectedRoom.roomNumber}</strong>{' '}
                      ({formatRoomFloor(effectiveSelectedRoom.floor)}
                      {selectedViewLabel ? ` · ${selectedViewLabel}` : ''}) để lưu trú khi hoàn tất đặt phòng.
                    </p>
                  )}
                </div>
              )}

              {/* Primary Booking Actions */}
              <div className="space-y-2.5 pt-1">
                {effectiveSelectedRoom ? (
                  <>
                    <Button
                      type="button"
                      variant="primary"
                      disabled={selectedRoomAvailability === false}
                      onClick={() => handleBookExactRoom(effectiveSelectedRoom)}
                      className="w-full py-3 font-bold text-sm"
                    >
                      <Sparkles className="w-4 h-4 mr-1.5" aria-hidden="true" />
                      {selectedRoomAvailability === false
                        ? `${unitLabel} ${effectiveSelectedRoom.roomNumber} đã có khách đặt`
                        : `Đặt đúng mã ${effectiveSelectedRoom.roomNumber}`}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleBookRoomType}
                      className="w-full text-xs"
                    >
                      Đổi ngày hoặc chọn số phòng khác trên trang đặt phòng
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="primary"
                      onClick={handleBookRoomType}
                      className="w-full py-3 font-bold text-sm"
                    >
                      Đặt loại phòng này ngay
                    </Button>
                    {allRooms.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          roomsSectionRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start',
                          })
                        }
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-[var(--color-primary-hover)] hover:underline cursor-pointer"
                      >
                        Chọn trực tiếp 1 trong {allRooms.length} số phòng bên dưới
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                <p className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  Giữ đúng số phòng bạn đã chọn xuyên suốt kỳ lưu trú
                </p>
                <p className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  Thanh toán linh hoạt qua VNPAY hoặc tại quầy lễ tân
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* 3. Full-Width Physical Rooms Showcase Section (Grouped by Floor & View) */}
      <section
        ref={roomsSectionRef}
        id="danh-sach-phong-thuc-te"
        className="bg-[var(--bg-secondary)] border-t border-[var(--border-color)] py-10 sm:py-14 scroll-mt-20"
      >
        <div className="site-container space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--color-primary-hover)]">
                <Layers className="w-4 h-4" aria-hidden="true" />
                Chọn trực tiếp số phòng
              </div>
              <h2
                className="text-2xl sm:text-3xl font-medium text-slate-900"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Khám phá &amp; chọn từng phòng theo Tầng &amp; Hướng nhìn ({allRooms.length} phòng)
              </h2>
              <p className="text-sm text-slate-600">
                Bấm vào từng phòng để xem toàn bộ ảnh thực tế phía trên, hoặc bấm <strong>Chọn đặt phòng</strong> để đặt đúng số phòng đó cho ngày {formatDate(effectiveCheckIn)} – {formatDate(effectiveCheckOut)}.
              </p>
            </div>

            {effectiveSelectedRoom && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedRoomId(null)}
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                Xem lại ảnh đại diện loại phòng
              </Button>
            )}
          </div>

          {/* View filter bar */}
          {availableViews.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveViewFilter('ALL')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  activeViewFilter === 'ALL'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-[var(--border-color)] hover:border-slate-400'
                }`}
              >
                Tất cả ({allRooms.length})
              </button>
              {availableViews.map(([view, count]) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => setActiveViewFilter(view)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    activeViewFilter === view
                      ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                      : 'bg-white text-slate-700 border-[var(--border-color)] hover:border-[var(--color-primary)]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  {ROOM_VIEW_LABELS[view]} ({count})
                </button>
              ))}
            </div>
          )}

          {roomsQuery.isPending ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Đang tải danh sách phòng thực tế...
            </div>
          ) : roomsQuery.isError ? (
            <div className="rounded-2xl border border-[var(--border-color)] bg-white p-6 text-center space-y-3">
              <p className="text-sm text-slate-600">Không tải được danh sách từng phòng thực tế.</p>
              <Button type="button" variant="outline" size="sm" onClick={() => roomsQuery.refetch()}>
                Thử lại
              </Button>
            </div>
          ) : groupedByFloor.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-color)] bg-white p-8 text-center text-sm text-slate-500">
              Chưa có phòng vật lý nào được mở trưng bày cho lựa chọn này.
            </div>
          ) : (
            <div className="space-y-8">
              {groupedByFloor.map(([floor, floorRooms]) => (
                <div key={floor} className="space-y-3">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                      {formatRoomFloor(floor)}
                    </h3>
                    <span className="text-xs text-slate-500">({floorRooms.length} phòng)</span>
                    <div className="h-px flex-1 bg-[var(--border-color)]" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                    {floorRooms.map((room) => {
                      const roomKey = room.id || room.roomId;
                      const isSelected = effectiveSelectedRoom?.id === room.id;
                      const roomFree = isRoomAvailable(roomKey);
                      const thumb = resolveMediaUrl(room.coverImageUrl || fallbackCoverImage);
                      const photoCount = room.galleryImages?.length || (thumb ? 1 : 0);

                      return (
                        <article
                          key={roomKey || room.roomNumber}
                          className={`group rounded-2xl overflow-hidden border bg-white flex flex-col transition-all ${
                            isSelected
                              ? 'border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/25 shadow-md'
                              : 'border-[var(--border-color)] hover:border-[var(--color-primary)] hover:shadow-sm'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectRoomCard(room)}
                            className="text-left flex-1 flex flex-col cursor-pointer"
                          >
                            <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={`${unitLabel} ${room.roomNumber}`}
                                  loading="lazy"
                                  className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                                    roomFree === false ? 'opacity-75 grayscale-[25%]' : ''
                                  }`}
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-300">
                                  <BedDouble className="w-8 h-8" />
                                </div>
                              )}

                              {isSelected ? (
                                <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--color-primary)] text-white text-[11px] font-bold shadow-xs">
                                  <Check className="w-3 h-3" aria-hidden="true" /> Đang xem
                                </span>
                              ) : roomFree === true ? (
                                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-emerald-600/90 text-white text-[10px] font-bold shadow-xs">
                                  Còn trống
                                </span>
                              ) : roomFree === false ? (
                                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-bold shadow-xs">
                                  Đã đặt
                                </span>
                              ) : null}

                              {room.hasCustomImages && (
                                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-200 text-[10px] font-bold">
                                  Ảnh riêng
                                </span>
                              )}
                              {photoCount > 0 && (
                                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/75 text-white text-[11px] font-semibold">
                                  <Images className="w-3 h-3" aria-hidden="true" /> {photoCount} ảnh
                                </span>
                              )}
                            </div>

                            <div className="p-4 space-y-2 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono font-bold text-base text-slate-900">
                                  {unitLabel} {room.roomNumber}
                                </span>
                                <span className="text-xs font-medium text-slate-500">
                                  {formatRoomFloor(room.floor)}
                                </span>
                              </div>

                              <div>
                                {room.viewType ? (
                                  <span
                                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                                      ROOM_VIEW_BADGE_STYLES[room.viewType]
                                    }`}
                                  >
                                    <Eye className="w-3 h-3 shrink-0" aria-hidden="true" />
                                    {ROOM_VIEW_LABELS[room.viewType]}
                                  </span>
                                ) : (
                                  <span className="text-xs text-slate-400">Hướng nhìn tiêu chuẩn</span>
                                )}
                              </div>
                            </div>
                          </button>

                          <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => handleSelectRoomCard(room)}
                              className="text-xs font-semibold text-slate-600 hover:text-[var(--color-primary-hover)] cursor-pointer"
                            >
                              {isSelected ? 'Đang xem bộ ảnh' : 'Xem bộ ảnh'}
                            </button>
                            {roomFree === false ? (
                              <span className="text-xs font-semibold text-slate-400">
                                Đã có khách đặt
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleBookExactRoom(room)}
                                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary-hover)] hover:underline cursor-pointer"
                              >
                                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                                Chọn mã {room.roomNumber}
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
