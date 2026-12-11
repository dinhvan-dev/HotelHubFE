export const resort = {
  name: 'HotelHub Resort & Spa',
  phone: '1900 8888',
  telephone: 'tel:19008888',
  email: 'reservation@hotelhub.com',
  address: 'Đại lộ Nguyễn Tất Thành, Bãi Dài, Cam Ranh, Khánh Hòa',
  map: 'https://www.google.com/maps/search/?api=1&query=%C4%90%E1%BA%A1i+l%E1%BB%99+Nguy%E1%BB%85n+T%E1%BA%A5t+Th%C3%A0nh%2C+B%C3%A3i+D%C3%A0i%2C+Cam+Ranh%2C+Kh%C3%A1nh+H%C3%B2a',
};

const mediaRoot = `${import.meta.env.BASE_URL}hospitality/`;

// Stock photographs illustrate the site until property-specific media is supplied.
export const resortImages = {
  hero: `${mediaRoot}hero.webp`,
  heroSmall: `${mediaRoot}hero-small.webp`,
  pool: `${mediaRoot}pool.webp`,
  room: `${mediaRoot}room.webp`,
  lounge: `${mediaRoot}lounge.webp`,
  spa: `${mediaRoot}spa.webp`,
  dining: `${mediaRoot}dining.webp`,
  shore: `${mediaRoot}shore.webp`,
  overview: `${mediaRoot}hotel.webp`,
};
