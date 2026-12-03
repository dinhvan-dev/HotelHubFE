import { ArrowRight, BedDouble, DoorOpen, Trash2 } from 'lucide-react';
import { RoomPhoto } from '../../../components/common/Hospitality';
import { Button } from '../../../components/ui/Button';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatRoomViewLabel } from '../../../constants/roomView';
import { displayStayDay } from '../stayDates';
import type { SelectedRoom } from '../roomSelection';

interface BookingSummaryProps {
  items: SelectedRoom[];
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  totalPrice: number;
  depositAmount?: number;
  depositLabel?: string;
  onRemoveItem?: (item: SelectedRoom) => void;
  onEditItem?: (item: SelectedRoom) => void;
  onContinue?: () => void;
  busy?: boolean;
  disabled?: boolean;
}

export function BookingSummary({
  items, checkInDate, checkOutDate, nights, totalPrice, depositAmount, depositLabel, onRemoveItem, onEditItem, onContinue, busy, disabled,
}: BookingSummaryProps) {
  return (
    <aside className="booking-panel booking-summary" aria-labelledby="booking-summary-title">
      <h2 id="booking-summary-title" tabIndex={-1}>Đặt phòng của bạn</h2>
      <div className="booking-stay">
        <div><small>Nhận phòng</small><strong>{displayStayDay(checkInDate)}</strong></div>
        <ArrowRight size={20} aria-hidden="true" />
        <div><small>Trả phòng</small><strong>{displayStayDay(checkOutDate)}</strong></div>
      </div>
      <p className="booking-summary__count" aria-live="polite"><span>{nights} đêm</span><strong>{items.length} phòng</strong></p>

      {items.length === 0 ? (
        <div className="booking-summary__empty"><BedDouble size={27} strokeWidth={1.5} aria-hidden="true" /><p>Chưa có thông tin đặt phòng</p></div>
      ) : (
        <>
          <ol className="booking-summary__items">
            {items.map((item, index) => {
              const viewLabel = formatRoomViewLabel(item.roomViewType);
              return (
                <li key={item.selectionId}>
                  <div className="booking-summary__thumb"><RoomPhoto src={item.imageUrl} alt="" /></div>
                  <div className="booking-summary__item-copy">
                    {item.roomNumber ? (
                      <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--color-primary)] text-white text-[11px] font-mono font-bold">
                          <DoorOpen size={11} aria-hidden="true" /> Phòng {item.roomNumber}
                        </span>
                        {item.roomFloor != null && (
                          <span className="text-[11px] text-slate-500 font-medium">
                            Tầng {item.roomFloor}
                            {viewLabel ? ` · ${viewLabel}` : ''}
                          </span>
                        )}
                      </div>
                    ) : (
                      <small>Phòng {index + 1}</small>
                    )}
                    <strong>{item.roomTypeName}</strong>
                    <p>{item.adults} người lớn{item.children > 0 ? ` · ${item.children} trẻ em` : ''}</p>
                    <p>{formatCurrency(item.basePricePerNight)} / đêm</p>
                    {onEditItem && <button type="button" className="text-link" onClick={() => onEditItem(item)} aria-label={`Chỉnh sửa số khách phòng ${item.roomNumber || index + 1}`}>Chỉnh sửa</button>}
                  </div>
                  {onRemoveItem && <button type="button" className="icon-button" aria-label={`Bỏ phòng ${item.roomNumber || index + 1}: ${item.roomTypeName}`} onClick={() => onRemoveItem(item)}><Trash2 size={17} /></button>}
                </li>
              );
            })}
          </ol>
          <div className="booking-summary__pricing">
            <h3>Thông tin thanh toán</h3>
            <div className="booking-summary__line"><span>Tiền phòng · {nights} đêm</span><strong>{formatCurrency(totalPrice)}</strong></div>
            {depositAmount !== undefined && depositAmount > 0 && (
              <div className="booking-summary__line">
                <span>{depositLabel || 'Tiền cọc dự kiến'}</span>
                <strong>{formatCurrency(depositAmount)}</strong>
              </div>
            )}
            <div className="booking-summary__line booking-summary__total" aria-live="polite"><span>Tổng dự kiến</span><strong>{formatCurrency(totalPrice)}</strong></div>
          </div>
          {onContinue && <Button className="booking-action" type="button" disabled={disabled} isLoading={busy} rightIcon={<ArrowRight size={18} aria-hidden="true" />} onClick={onContinue}>Tiếp tục</Button>}
        </>
      )}
    </aside>
  );
}
