import { useId, useState } from 'react';
import { ChevronDown, ChevronUp, Mail, MapPin, Phone } from 'lucide-react';
import { EditorialRoomCard, EditorialRoomCategoryCard, ResortHeroImage, SectionHeading } from '../components/common/Hospitality';
import { ResortContact, ResortExperiences, ResortGallery, ResortIntro, ResortJournal } from '../components/common/ResortSections';
import { resort } from '../constants/hospitality';
import { usePublicRoomTypes } from '../features/property/usePublicRoomTypes';
import { groupRoomCategoryCards } from '../features/property/roomCategoryCards';
import { isWholeUnit } from '../features/property/constants/lodging';
import { useDocumentTitle } from '../hooks';

export function ResortPage() {
  useDocumentTitle('Giới thiệu resort');
  const [expanded, setExpanded] = useState(false);
  const roomsId = useId();
  const roomsQuery = usePublicRoomTypes();
  const rooms = roomsQuery.data ?? [];
  const categories = groupRoomCategoryCards(rooms);
  const otherStays = rooms.filter((room) => isWholeUnit(room.lodgingKind) || !room.roomCategoryId || !room.roomCategoryName);
  const visibleStays = expanded ? otherStays : otherStays.slice(0, Math.max(0, 6 - categories.length));

  return (
    <>
      <section className="resort-hero resort-hero--overview" aria-labelledby="resort-title">
        <ResortHeroImage overview />
        <div className="resort-hero__info">
          <div className="resort-hero__wordmark" aria-hidden="true">Resort</div>
          <div>
            <h1 id="resort-title">{resort.name}</h1>
            <a href={resort.map} target="_blank" rel="noreferrer"><MapPin size={18} aria-hidden="true" /> {resort.address}</a>
          </div>
          <div>
            <a href={resort.telephone}><Phone size={18} aria-hidden="true" /> {resort.phone}</a>
            <a href={`mailto:${resort.email}`}><Mail size={18} aria-hidden="true" /> Gửi email cho Resort</a>
          </div>
        </div>
      </section>
      <ResortIntro detail />
      <section className="site-section" aria-busy={roomsQuery.isPending}>
        <div className="site-container">
          <SectionHeading title="Phòng, villa và bungalow" />
          {roomsQuery.isPending && <p className="site-message" role="status">Đang tải danh sách chỗ ở…</p>}
          {roomsQuery.isError && <div className="site-message" role="alert">Chưa tải được danh sách chỗ ở. <button className="text-link" type="button" onClick={() => roomsQuery.refetch()}>Thử lại</button></div>}
          {roomsQuery.isSuccess && rooms.length === 0 && <p className="site-message">Hiện chưa có chỗ ở để hiển thị.</p>}
          <div className="site-grid-3" id={roomsId}>
            {categories.map((category) => <EditorialRoomCategoryCard key={category.id} category={category} />)}
            {visibleStays.map((room) => <EditorialRoomCard key={room.id ?? room.roomTypeId ?? room.code} room={room} />)}
          </div>
          {categories.length + otherStays.length > 6 && <div className="section-action"><button type="button" className="text-link" aria-controls={roomsId} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? 'Thu gọn' : 'Xem thêm'} {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button></div>}
        </div>
      </section>
      <ResortExperiences carousel />
      <ResortJournal />
      <ResortGallery />
      <ResortContact />
    </>
  );
}
