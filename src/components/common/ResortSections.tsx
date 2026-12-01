import { ArrowRight, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { hotel, resortImages } from '../../constants/hospitality';
import { Carousel, SectionHeading } from './Hospitality';

const experiences = [
  { title: 'Hồ bơi', image: resortImages.pool, description: 'Thư giãn bên mặt nước và dành thời gian nghỉ ngơi ngoài trời.' },
  { title: 'Spa & thư giãn', image: resortImages.spa, description: 'Liên hệ khách sạn để hỏi về các liệu trình và giờ phục vụ.' },
  { title: 'Ẩm thực', image: resortImages.dining, description: 'Hỏi khách sạn về thực đơn và thời gian phục vụ trong kỳ lưu trú.' },
  { title: 'Đưa đón sân bay', image: resortImages.lounge, description: 'Liên hệ khách sạn để sắp xếp việc đưa đón tại sân bay Cam Ranh.' },
];

const localExperience = { title: 'Dạo biển Cam Ranh', image: resortImages.shore, description: 'Dành thời gian khám phá bờ biển Bãi Dài trong chuyến đi Cam Ranh.' };

const journal = [
  { title: 'Chọn hạng phòng phù hợp', image: resortImages.room, text: 'So sánh cấu hình giường và sức chứa trước khi chọn phòng cho gia đình hoặc nhóm bạn.', action: 'Xem hạng phòng', to: '/rooms' },
  { title: 'Lên lịch cho kỳ nghỉ', image: resortImages.shore, text: 'Kiểm tra phòng trống theo ngày đến, ngày đi và số khách trước khi xác nhận chuyến đi.', action: 'Tìm phòng', to: '/booking' },
  { title: 'Đường đến HotelHub', image: resortImages.hotel, text: 'Xem địa chỉ và thông tin liên hệ để chuẩn bị cho hành trình tới Cam Ranh.', action: 'Xem thông tin khách sạn', to: '/hotel' },
];

export function ResortIntro({ detail = false }: { detail?: boolean }) {
  return (
    <section className="site-section site-section--cream" id="gioi-thieu">
      <div className="site-container resort-intro">
        <div>
          <p className="section-kicker">Về HotelHub</p>
          <h2 className={detail ? 'resort-intro__script' : undefined}>{detail ? hotel.name : 'Một khoảng nghỉ tại Cam Ranh'}</h2>
          <p>HotelHub Resort &amp; Spa nằm tại Bãi Dài, Cam Ranh. Quý khách có thể tìm hạng phòng theo nhu cầu và gửi yêu cầu lưu trú khi đặt trực tuyến.</p>
          <p>Khám phá không gian nghỉ ngơi, ẩm thực và các dịch vụ trong kỳ lưu trú.</p>
          {!detail && <Link className="ds-button ds-button--outline" to="/hotel">Về khách sạn <ArrowRight size={18} aria-hidden="true" /></Link>}
        </div>
        <img src={resortImages.lounge} alt="Ảnh minh họa kiến trúc khách sạn" loading="lazy" decoding="async" />
        <img src={resortImages.pool} alt="Ảnh minh họa hồ bơi ngoài trời" loading="lazy" decoding="async" />
      </div>
    </section>
  );
}

export function ResortExperiences({ carousel = false }: { carousel?: boolean }) {
  const cards = (carousel ? experiences : [...experiences, localExperience]).map(({ title, image, description }) => (
    <details className="experience-card" key={title}>
      <summary>
        <img src={image} alt="" loading="lazy" decoding="async" />
        <span>{title}<ArrowRight size={23} aria-hidden="true" /></span>
      </summary>
      <p>{description} <a href={hotel.telephone}>Gọi khách sạn</a></p>
    </details>
  ));
  return (
    <section className="site-section" id="trai-nghiem">
      <div className="site-container">
        <SectionHeading title="Trải nghiệm tại HotelHub">Dành thời gian cho những điều bạn yêu thích trong kỳ nghỉ.</SectionHeading>
        {carousel ? <Carousel label="Dịch vụ và tiện ích">{cards}</Carousel> : <div className="experience-grid">{cards}</div>}
      </div>
    </section>
  );
}

export function ResortJournal() {
  return (
    <section className="site-section">
      <div className="site-container">
        <SectionHeading title="Cẩm nang kỳ nghỉ" />
        <div className="site-grid-3">
          {journal.map(({ title, image, text, action, to }) => (
            <article className="journal-card" key={title}>
              <img src={image} alt="" loading="lazy" decoding="async" />
              <h3>{title}</h3><p>{text}</p>
              <Link to={to} className="text-link">{action} <ArrowRight size={17} aria-hidden="true" /></Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ResortGallery() {
  const gallery = [
    { image: resortImages.shore, alt: 'Bờ biển cát trắng' },
    { image: resortImages.room, alt: 'Phòng nghỉ với nội thất tông ấm' },
    { image: resortImages.pool, alt: 'Hồ bơi ngoài trời' },
    { image: resortImages.dining, alt: 'Không gian nhà hàng' },
  ];
  return (
    <section className="site-section site-section--cream">
      <div className="site-container">
        <SectionHeading title="Cảm hứng nghỉ dưỡng">Bộ ảnh minh họa cho kỳ nghỉ.</SectionHeading>
        <div className="resort-gallery">
          {gallery.map(({ image, alt }) => <img key={image} src={image} alt={alt} loading="lazy" decoding="async" />)}
        </div>
      </div>
    </section>
  );
}

export function ResortContact() {
  return (
    <section className="resort-contact" aria-labelledby="resort-contact-title">
      <img src={resortImages.shore} alt="" loading="lazy" decoding="async" />
      <div className="site-container">
        <h2 id="resort-contact-title">Lên kế hoạch cho kỳ nghỉ</h2>
        <p>Liên hệ HotelHub để hỏi về phòng, dịch vụ và ưu đãi hiện có.</p>
        <a className="ds-button ds-button--white" href={`mailto:${hotel.email}`}><Mail size={19} aria-hidden="true" /> Liên hệ đặt phòng</a>
      </div>
    </section>
  );
}
