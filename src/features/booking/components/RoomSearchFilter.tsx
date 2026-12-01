import { useState, type FormEvent } from 'react';
import { Building2, CalendarDays, ChevronDown, Search, Users } from 'lucide-react';
import { hotel } from '../../../constants/hospitality';
import { calculateNights, getTodayString } from '../../../utils/formatDate';
import { displayStayDay, nextStayDay, validStay } from '../stayDates';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { QuantityStepper } from './QuantityStepper';

export interface RoomSearchCriteriaPayload {
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  adults?: number;
  children?: number;
}

interface RoomSearchFilterProps {
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialAdults?: number;
  initialChildren?: number;
  onSearch: (criteria: RoomSearchCriteriaPayload) => void;
  isLoading?: boolean;
}

export function RoomSearchFilter({
  initialCheckIn, initialCheckOut, initialAdults = 2, initialChildren = 0, onSearch, isLoading,
}: RoomSearchFilterProps) {
  const today = getTodayString();
  const [checkIn, setCheckIn] = useState(initialCheckIn || today);
  const [checkOut, setCheckOut] = useState(initialCheckOut || nextStayDay(today));
  const [adults, setAdults] = useState(initialAdults);
  const [children, setChildren] = useState(initialChildren);
  const [panel, setPanel] = useState<'dates' | 'guests' | null>(null);
  const [pendingDates, setPendingDates] = useState({ in: checkIn, out: checkOut });
  const [pendingGuests, setPendingGuests] = useState({ adults, children });
  const [error, setError] = useState('');
  const closePanel = () => setPanel(null);
  const dateValid = validStay(pendingDates.in, pendingDates.out);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validStay(checkIn, checkOut)) {
      setError('Ngày nhận phòng không được ở quá khứ và ngày trả phòng phải sau ngày nhận phòng.');
      return;
    }
    setError('');
    onSearch({ checkInDate: checkIn, checkOutDate: checkOut, guests: adults + children, adults, children });
  }

  return (
    <>
      <form className="booking-search" onSubmit={search}>
        <div className="booking-search__field">
          <Building2 size={21} aria-hidden="true" />
          <span><small>Khách sạn</small><strong>{hotel.name}</strong></span>
        </div>
        <button type="button" className="booking-search__field" aria-haspopup="dialog" onClick={() => {
          setPendingDates({ in: checkIn, out: checkOut }); setPanel('dates');
        }}>
          <CalendarDays size={21} aria-hidden="true" />
          <span><small>Ngày nhận – trả phòng</small><strong>{displayStayDay(checkIn)} – {displayStayDay(checkOut)}</strong></span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
        <button type="button" className="booking-search__field" aria-haspopup="dialog" onClick={() => {
          setPendingGuests({ adults, children }); setPanel('guests');
        }}>
          <Users size={21} aria-hidden="true" />
          <span><small>Số khách mỗi phòng</small><strong>{adults} người lớn{children > 0 ? ` · ${children} trẻ em` : ''}</strong></span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
        <Button type="submit" isLoading={isLoading} className="booking-search__submit" leftIcon={<Search size={18} aria-hidden="true" />}>Tìm phòng</Button>
        {error && <p role="alert" className="booking-search__error">{error}</p>}
      </form>

      <Modal isOpen={panel === 'dates'} onClose={closePanel} title="Ngày lưu trú">
        <form className="booking-dialog-form" onSubmit={(event) => {
          event.preventDefault();
          if (!dateValid) return;
          setCheckIn(pendingDates.in); setCheckOut(pendingDates.out); setError(''); closePanel();
        }}>
          <div className="booking-form-grid">
            <label>Nhận phòng<input type="date" min={today} required value={pendingDates.in} onChange={(event) => {
              const value = event.target.value;
              setPendingDates((previous) => ({ in: value, out: value && value >= previous.out ? nextStayDay(value) : previous.out }));
            }} /></label>
            <label>Trả phòng<input type="date" min={pendingDates.in ? nextStayDay(pendingDates.in) : nextStayDay(today)} required value={pendingDates.out} onChange={(event) => setPendingDates((previous) => ({ ...previous, out: event.target.value }))} /></label>
          </div>
          <p className="booking-muted">{dateValid ? `${calculateNights(pendingDates.in, pendingDates.out)} đêm` : 'Chọn ngày đến từ hôm nay và ngày đi sau ngày đến.'}</p>
          <Button type="submit" disabled={!dateValid}>Xác nhận ngày</Button>
        </form>
      </Modal>

      <Modal isOpen={panel === 'guests'} onClose={closePanel} title="Số khách mỗi phòng">
        <div className="booking-dialog-form">
          <div className="booking-guest-row"><span>Người lớn</span><QuantityStepper label="người lớn" value={pendingGuests.adults} min={1} max={6} onChange={(value) => setPendingGuests((previous) => ({ ...previous, adults: value }))} /></div>
          <div className="booking-guest-row"><span>Trẻ em</span><QuantityStepper label="trẻ em" value={pendingGuests.children} min={0} max={4} onChange={(value) => setPendingGuests((previous) => ({ ...previous, children: value }))} /></div>
          <Button type="button" onClick={() => { setAdults(pendingGuests.adults); setChildren(pendingGuests.children); closePanel(); }}>Xác nhận số khách</Button>
        </div>
      </Modal>
    </>
  );
}
