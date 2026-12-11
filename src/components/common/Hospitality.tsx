import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, BedDouble } from 'lucide-react';
import { Link } from 'react-router-dom';
import { resortImages } from '../../constants/hospitality';
import { formatCurrency } from '../../utils/formatCurrency';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import type { RoomTypeResponse } from '../../features/property/types/room.types';
import type { RoomCategoryCard } from '../../features/property/roomCategoryCards';
import { isWholeUnit, lodgingKindLabel } from '../../features/property/constants/lodging';

export function ResortHeroImage({ overview = false }: { overview?: boolean }) {
  return (
    <img
      className="resort-hero__image"
      src={overview ? resortImages.overview : resortImages.hero}
      srcSet={overview ? undefined : `${resortImages.heroSmall} 800w, ${resortImages.hero} 1920w`}
      sizes="100vw"
      fetchPriority="high"
      alt=""
    />
  );
}

export function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="section-heading"><h2>{title}</h2>{children && <p>{children}</p>}</div>;
}

export function RoomPhoto({ src, alt }: { src?: string; alt: string }) {
  const [failedSource, setFailedSource] = useState<string>();
  const resolved = resolveMediaUrl(src);
  if (!resolved || failedSource === resolved) return <div className="room-photo-placeholder" role="img" aria-label="Chưa có ảnh phòng"><BedDouble size={36} strokeWidth={1.25} /></div>;
  return <img src={resolved} loading="lazy" decoding="async" alt={alt} onError={() => setFailedSource(resolved)} />;
}

export function EditorialRoomCard({ room }: { room: RoomTypeResponse }) {
  const id = room.id ?? room.roomTypeId;
  const detailId = id || room.code;
  const wholeUnit = isWholeUnit(room.lodgingKind);
  const bookingLabel = wholeUnit ? 'Đặt nguyên căn' : 'Đặt phòng';
  return (
    <article className="editorial-room">
      <RoomPhoto src={room.coverImageUrl || room.imageUrl} alt={room.name} />
      <div className="editorial-room__content">
        <div>
          {Number.isFinite(room.basePrice) && <p>{formatCurrency(room.basePrice)}{wholeUnit ? ' / căn / đêm' : ''}</p>}
          <h3 title={room.name}>
            {detailId ? (
              <Link to={`/rooms/${encodeURIComponent(detailId)}`} className="hover:underline underline-offset-4">
                {room.name}
              </Link>
            ) : (
              room.name
            )}
          </h3>
          {wholeUnit && <p>{lodgingKindLabel(room.lodgingKind)} · {room.bedroomCount ?? 1} phòng ngủ</p>}
        </div>
        {id && <Link className="ds-button ds-button--primary" to={`/booking?roomTypeId=${encodeURIComponent(id)}&lodgingKind=${room.lodgingKind ?? 'ROOM'}`} aria-label={`${bookingLabel} ${room.name}`}>{bookingLabel}</Link>}
      </div>
    </article>
  );
}

export function EditorialRoomCategoryCard({ category, view, adults, maxPrice, keyword }: {
  category: RoomCategoryCard;
  view?: string;
  adults?: string;
  maxPrice?: string;
  keyword?: string;
}) {
  const query = new URLSearchParams({ lodgingKind: 'ROOM', roomCategoryId: category.id });
  if (view) query.set('viewType', view);
  if (adults) query.set('adults', adults);
  if (maxPrice) query.set('maxPrice', maxPrice);
  if (keyword) query.set('keyword', keyword);

  return (
    <article className="editorial-room">
      <RoomPhoto src={category.image} alt={`Phòng hạng ${category.name}`} />
      <div className="editorial-room__content">
        <div>
          {Number.isFinite(category.startingPrice) && <p>Từ {formatCurrency(category.startingPrice)} / đêm</p>}
          <h3>{category.name}</h3>
        </div>
        <Link className="ds-button ds-button--primary" to={`/booking?${query}`} aria-label={`Chọn hạng ${category.name}`}>
          Chọn hạng
        </Link>
      </div>
    </article>
  );
}

export function Carousel({ label, children }: { label: string; children: ReactNode[] }) {
  const track = useRef<HTMLUListElement>(null);
  const id = useId();
  const [edges, setEdges] = useState({ first: true, last: true });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const update = () => setEdges({
      first: element.scrollLeft < 2,
      last: element.scrollWidth - element.clientWidth - element.scrollLeft < 2,
    });
    const resize = new ResizeObserver(update);
    resize.observe(element);
    element.addEventListener('scroll', update, { passive: true });
    return () => {
      resize.disconnect();
      element.removeEventListener('scroll', update);
    };
  }, [children.length]);

  function move(direction: number) {
    const element = track.current;
    if (!element) return;
    const first = element.children[0] as HTMLElement | undefined;
    const second = element.children[1] as HTMLElement | undefined;
    const distance = first && second ? second.offsetLeft - first.offsetLeft : element.clientWidth;
    element.scrollBy({ left: direction * distance, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  return (
    <section className="site-carousel" aria-label={label}>
      <ul ref={track} id={id} className="site-carousel__track" tabIndex={0}>
        {children.map((child, index) => <li key={index}>{child}</li>)}
      </ul>
      {(!edges.first || !edges.last) && (
        <div className="site-carousel__controls">
          <button type="button" className="icon-button" aria-label="Cuộn về trước" aria-controls={id} disabled={edges.first} onClick={() => move(-1)}><ArrowLeft size={21} /></button>
          <button type="button" className="icon-button" aria-label="Cuộn về sau" aria-controls={id} disabled={edges.last} onClick={() => move(1)}><ArrowRight size={21} /></button>
        </div>
      )}
    </section>
  );
}
