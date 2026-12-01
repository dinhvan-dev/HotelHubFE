import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { EditorialRoomCard } from '../components/common/Hospitality';
import { RoomTypeDetails } from '../features/property/components/RoomTypeDetails';
import { propertyApi } from '../features/property/services/propertyApi';
import { ROOM_VIEW_OPTIONS } from '../constants/roomView';
import { useDocumentTitle } from '../hooks';

export function RoomsPage() {
  useDocumentTitle('Loại phòng | HotelHub Resort & Spa');
  const [category, setCategory] = useState('');
  const [viewType, setViewType] = useState('');
  const [keyword, setKeyword] = useState('');
  const [occupancy, setOccupancy] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const categories = useQuery({
    queryKey: ['roomCategories'],
    queryFn: ({ signal }) => propertyApi.getRoomCategories({ signal }),
  });
  const rooms = useQuery({
    queryKey: ['publicRoomTypes', category, occupancy, maxPrice],
    queryFn: ({ signal }) => occupancy || maxPrice
      ? propertyApi.filterRoomTypes({
        roomCategoryId: category || undefined,
        adults: Number(occupancy) || 1,
        children: 0,
        maxPrice: Number(maxPrice) || undefined,
      })
      : propertyApi.getRoomTypes(category || undefined, { signal }),
  });
  const search = keyword.trim().toLocaleLowerCase('vi');
  const results = (rooms.data?.data ?? []).filter((room) =>
    room.active !== false &&
    (!viewType || room.viewType === viewType) &&
    (!search || [room.name, room.code, room.bedConfiguration].some((value) => value?.toLocaleLowerCase('vi').includes(search))) &&
    (!occupancy || room.maxOccupancy + (room.extraAdultsAllowed ?? 0) >= Number(occupancy)) &&
    (!maxPrice || room.basePrice <= Number(maxPrice))
  );

  return (
    <div className="room-catalog">
      <section className="room-catalog__intro">
        <div className="site-container">
          <h1>Danh mục phòng nghỉ dưỡng</h1>
          <p>Tìm không gian lưu trú theo hạng phòng, hướng nhìn, kiểu giường và số khách.</p>
        </div>
      </section>
      <section className="site-container room-catalog__content" aria-label="Danh sách loại phòng">
        <div className="room-catalog__filters">
          <label>Tìm phòng <input type="search" value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Tên, mã phòng hoặc kiểu giường" /></label>
          <label>Hạng phòng <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">Tất cả hạng phòng</option>
            {categories.data?.data?.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select></label>
          <label>Hướng nhìn <select value={viewType} onChange={(event) => setViewType(event.target.value)}>
            <option value="">Tất cả hướng nhìn</option>
            {ROOM_VIEW_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select></label>
          <label>Sức chứa <select value={occupancy} onChange={(event) => setOccupancy(event.target.value)}>
            <option value="">Tất cả số khách</option>
            {[2, 3, 4].map((count) => <option key={count} value={count}>Từ {count} khách</option>)}
          </select></label>
          <label>Giá tối đa <select value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)}>
            <option value="">Tất cả mức giá</option>
            {[1, 2, 3].map((million) => <option key={million} value={million * 1000000}>{million}.000.000 ₫</option>)}
          </select></label>
        </div>
        {rooms.isPending && <p role="status" className="site-message">Đang tải hạng phòng…</p>}
        {rooms.isError && <div role="alert" className="site-message">Không tải được danh sách phòng. <button type="button" className="text-link" onClick={() => rooms.refetch()}>Thử lại</button></div>}
        {rooms.isSuccess && results.length === 0 && <p className="site-message">Không tìm thấy phòng phù hợp. Hãy thử thay đổi bộ lọc.</p>}
        <div className="site-grid-3">
          {results.map((room) => <div className="catalog-room" key={room.id ?? room.roomTypeId ?? room.code}>
            <EditorialRoomCard room={room} />
            <RoomTypeDetails roomType={room} />
          </div>)}
        </div>
      </section>
    </div>
  );
}
