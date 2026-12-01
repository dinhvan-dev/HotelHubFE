import { useId, useState } from 'react';
import { ChevronDown, ChevronUp, Mail, MapPin, Phone } from 'lucide-react';
import { EditorialRoomCard, ResortHeroImage, SectionHeading } from '../components/common/Hospitality';
import { ResortContact, ResortExperiences, ResortGallery, ResortIntro, ResortJournal } from '../components/common/ResortSections';
import { hotel } from '../constants/hospitality';
import { usePublicRoomTypes } from '../features/property/usePublicRoomTypes';
import { useDocumentTitle } from '../hooks';

export function HotelPage() {
  useDocumentTitle('Khách sạn | HotelHub Resort & Spa');
  const [expanded, setExpanded] = useState(false);
  const roomsId = useId();
  const roomsQuery = usePublicRoomTypes();
  const rooms = roomsQuery.data ?? [];

  return (
    <>
      <section className="resort-hero resort-hero--hotel" aria-labelledby="hotel-title">
        <ResortHeroImage hotel />
        <div className="hotel-hero__info">
          <div className="hotel-hero__wordmark" aria-hidden="true">HotelHub</div>
          <div>
            <h1 id="hotel-title">{hotel.name}</h1>
            <a href={hotel.map} target="_blank" rel="noreferrer"><MapPin size={18} aria-hidden="true" /> {hotel.address}</a>
          </div>
          <div>
            <a href={hotel.telephone}><Phone size={18} aria-hidden="true" /> {hotel.phone}</a>
            <a href={`mailto:${hotel.email}`}><Mail size={18} aria-hidden="true" /> {hotel.email}</a>
          </div>
        </div>
      </section>
      <ResortIntro detail />
      <section className="site-section" aria-busy={roomsQuery.isPending}>
        <div className="site-container">
          <SectionHeading title="Các hạng phòng" />
          {roomsQuery.isPending && <p className="site-message" role="status">Đang tải danh sách phòng…</p>}
          {roomsQuery.isError && <div className="site-message" role="alert">Chưa tải được danh sách phòng. <button className="text-link" type="button" onClick={() => roomsQuery.refetch()}>Thử lại</button></div>}
          {roomsQuery.isSuccess && rooms.length === 0 && <p className="site-message">Hiện chưa có hạng phòng để hiển thị.</p>}
          <div className="site-grid-3" id={roomsId}>
            {(expanded ? rooms : rooms.slice(0, 6)).map((room) => <EditorialRoomCard key={room.id ?? room.roomTypeId ?? room.code} room={room} />)}
          </div>
          {rooms.length > 6 && <div className="section-action"><button type="button" className="text-link" aria-controls={roomsId} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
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
