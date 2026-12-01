import { ArrowDown, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Carousel, EditorialRoomCard, ResortHeroImage, SectionHeading } from '../components/common/Hospitality';
import { ResortContact, ResortExperiences, ResortGallery, ResortIntro, ResortJournal } from '../components/common/ResortSections';
import { hotel, resortImages } from '../constants/hospitality';
import { RoomSearchFilter } from '../features/booking/components/RoomSearchFilter';
import { usePublicRoomTypes } from '../features/property/usePublicRoomTypes';
import { useDocumentTitle } from '../hooks';

export function HomePage() {
  const navigate = useNavigate();
  useDocumentTitle('HotelHub Resort & Spa | Nghỉ dưỡng tại Cam Ranh');
  const { data } = usePublicRoomTypes();
  const rooms = data?.slice(0, 6) ?? [];

  return (
    <>
      <section className="resort-hero resort-hero--home" aria-labelledby="home-title">
        <ResortHeroImage />
        <div className="resort-hero__content">
          <p className="hero-location">Cam Ranh · Việt Nam</p>
          <h1 id="home-title">Chậm lại bên bờ biển</h1>
          <p>Tận hưởng những ngày nghỉ thảnh thơi tại HotelHub Resort &amp; Spa.</p>
          <Link to="/hotel" className="ds-button ds-button--image">Khám phá khách sạn <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <a className="hero-scroll" href="#gioi-thieu" aria-label="Cuộn đến phần giới thiệu"><ArrowDown size={22} /></a>
      </section>

      <section className="home-search site-container" aria-label="Tìm phòng">
        <RoomSearchFilter onSearch={({ checkInDate, checkOutDate, adults, children }) => {
          const params = new URLSearchParams({
            checkIn: checkInDate, checkOut: checkOutDate, adults: String(adults ?? 2), children: String(children ?? 0),
          });
          navigate(`/booking?${params}`);
        }} />
      </section>

      <ResortIntro />
      <ResortExperiences />

      <section className="site-section">
        {rooms.length > 0 ? <div className="site-container">
          <SectionHeading title="Chọn phòng cho kỳ nghỉ của bạn">Khám phá các hạng phòng và tìm cấu hình giường phù hợp với chuyến đi.</SectionHeading>
          <Carousel label="Hạng phòng nổi bật">{rooms.map((room) => <EditorialRoomCard key={room.id ?? room.roomTypeId ?? room.code} room={room} />)}</Carousel>
          <div className="section-action"><Link className="ds-button ds-button--outline" to="/rooms">Xem tất cả hạng phòng <ArrowRight size={18} aria-hidden="true" /></Link></div>
        </div> : <div className="site-container resort-feature">
          <img src={resortImages.room} alt="Ảnh minh họa nội thất phòng nghỉ" loading="lazy" decoding="async" />
          <div>
            <p className="section-kicker">Lưu trú</p>
            <h2>Chọn phòng cho kỳ nghỉ của bạn</h2>
            <p>Tìm hạng phòng, cấu hình giường và sức chứa phù hợp cho chuyến đi.</p>
            <Link className="ds-button ds-button--outline" to="/rooms">Xem các hạng phòng <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>}
      </section>

      <section className="destination-strip" aria-labelledby="destination-title">
        <img src={resortImages.hotel} alt="Ảnh minh họa khu nghỉ dưỡng ven biển" loading="lazy" decoding="async" />
        <div>
          <h2 id="destination-title">{hotel.name}</h2>
          <Link to="/hotel" className="ds-button ds-button--image">Khám phá khách sạn</Link>
        </div>
      </section>

      <ResortJournal />
      <ResortGallery />
      <ResortContact />
    </>
  );
}
