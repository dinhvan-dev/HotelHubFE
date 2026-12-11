import { useState, type FormEvent } from 'react';
import { BedDouble, Building2, CalendarDays, ChevronDown, Search } from 'lucide-react';
import { calculateNights, getTodayString } from '../../../utils/formatDate';
import { displayStayDay, nextStayDay, STANDARD_CHECK_IN_TIME, STANDARD_CHECK_OUT_TIME, validStay, validStayTime } from '../stayDates';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { BED_OPTIONS, parseBedFilter, type BedFilter } from '../roomSelection';
import { LODGING_KIND_OPTIONS, parseLodgingFilter, type LodgingFilter } from '../../property/constants/lodging';

export interface RoomSearchCriteriaPayload {
  checkInDate: string;
  checkOutDate: string;
  expectedCheckInTime: string;
  expectedCheckOutTime: string;
  bed: BedFilter;
  lodgingKind: LodgingFilter;
}

interface RoomSearchFilterProps {
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialCheckInTime?: string;
  initialCheckOutTime?: string;
  initialBed?: BedFilter;
  initialLodgingKind?: LodgingFilter;
  onSearch: (criteria: RoomSearchCriteriaPayload) => void;
  searchOnStayConfirm?: boolean;
  isLoading?: boolean;
}

export function RoomSearchFilter({
  initialCheckIn, initialCheckOut, initialCheckInTime = STANDARD_CHECK_IN_TIME,
  initialCheckOutTime = STANDARD_CHECK_OUT_TIME, initialBed = '', initialLodgingKind = '', onSearch, searchOnStayConfirm, isLoading,
}: RoomSearchFilterProps) {
  const today = getTodayString();
  const [stay, setStay] = useState({
    checkInDate: initialCheckIn || today,
    checkOutDate: initialCheckOut || nextStayDay(today),
    expectedCheckInTime: initialCheckInTime,
    expectedCheckOutTime: initialCheckOutTime,
  });
  const [bed, setBed] = useState<BedFilter>(initialBed);
  const [lodgingKind, setLodgingKind] = useState<LodgingFilter>(initialLodgingKind);
  const [isStayOpen, setIsStayOpen] = useState(false);
  const [pendingStay, setPendingStay] = useState(stay);
  const [error, setError] = useState('');
  const dateValid = validStay(pendingStay.checkInDate, pendingStay.checkOutDate);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validStay(stay.checkInDate, stay.checkOutDate)) {
      setError('Ngày nhận phòng không được ở quá khứ và ngày trả phòng phải sau ngày nhận phòng.');
      return;
    }
    setError('');
    onSearch({ ...stay, bed, lodgingKind });
  }

  return (
    <>
      <form className="booking-search" onSubmit={search}>
        <button type="button" className="booking-search__field" aria-haspopup="dialog" onClick={() => {
          setPendingStay(stay); setIsStayOpen(true);
        }}>
          <CalendarDays size={21} aria-hidden="true" />
          <span>
            <small>Ngày giờ nhận – trả phòng</small>
            <strong>{displayStayDay(stay.checkInDate)} · {stay.expectedCheckInTime}</strong>
            <strong>{displayStayDay(stay.checkOutDate)} · {stay.expectedCheckOutTime}</strong>
          </span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
        <label className="booking-search__field">
          <BedDouble size={21} aria-hidden="true" />
          <span>
            <small>Loại giường</small>
            <select value={bed} onChange={(event) => setBed(parseBedFilter(event.target.value))}>
              <option value="">Tất cả loại giường</option>
              {BED_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </span>
        </label>
        <label className="booking-search__field">
          <Building2 size={21} aria-hidden="true" />
          <span>
            <small>Loại chỗ ở</small>
            <select value={lodgingKind} onChange={(event) => setLodgingKind(parseLodgingFilter(event.target.value))}>
              <option value="">Tất cả loại chỗ ở</option>
              {LODGING_KIND_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </span>
        </label>
        <Button type="submit" isLoading={isLoading} className="booking-search__submit" leftIcon={<Search size={18} aria-hidden="true" />}>Tìm chỗ trống</Button>
        {error && <p role="alert" className="booking-search__error">{error}</p>}
      </form>

      <Modal isOpen={isStayOpen} onClose={() => setIsStayOpen(false)} title="Ngày giờ lưu trú">
        <form className="booking-dialog-form" onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const nextStay = {
            checkInDate: String(data.get('checkInDate') ?? ''),
            checkOutDate: String(data.get('checkOutDate') ?? ''),
            expectedCheckInTime: String(data.get('expectedCheckInTime') ?? ''),
            expectedCheckOutTime: String(data.get('expectedCheckOutTime') ?? ''),
          };
          if (!validStay(nextStay.checkInDate, nextStay.checkOutDate)
            || !validStayTime(nextStay.expectedCheckInTime) || !validStayTime(nextStay.expectedCheckOutTime)) return;
          setStay(nextStay); setError(''); setIsStayOpen(false);
          if (searchOnStayConfirm) onSearch({ ...nextStay, bed, lodgingKind });
        }}>
          <div className="booking-form-grid">
            <label>Ngày nhận phòng<input name="checkInDate" type="date" min={today} required value={pendingStay.checkInDate} onChange={(event) => {
              const value = event.target.value;
              setPendingStay((previous) => ({ ...previous, checkInDate: value,
                checkOutDate: value && value >= previous.checkOutDate ? nextStayDay(value) : previous.checkOutDate }));
            }} /></label>
            <label>Ngày trả phòng<input name="checkOutDate" type="date" min={nextStayDay(pendingStay.checkInDate || today)} required value={pendingStay.checkOutDate} onChange={(event) => setPendingStay((previous) => ({ ...previous, checkOutDate: event.target.value }))} /></label>
            <label>Giờ nhận phòng dự kiến<input name="expectedCheckInTime" type="time" required defaultValue={stay.expectedCheckInTime} /></label>
            <label>Giờ trả phòng dự kiến<input name="expectedCheckOutTime" type="time" required defaultValue={stay.expectedCheckOutTime} /></label>
          </div>
          <p className="booking-muted">{dateValid ? `${calculateNights(pendingStay.checkInDate, pendingStay.checkOutDate)} đêm · Giờ địa phương của resort` : 'Chọn ngày đến từ hôm nay và ngày đi sau ngày đến.'}</p>
          <Button type="submit" disabled={!dateValid}>Xác nhận ngày giờ</Button>
        </form>
      </Modal>
    </>
  );
}
