import { ArrowRight, BedDouble, DoorOpen, Trash2 } from 'lucide-react';
import { RoomPhoto } from '../../../components/common/Hospitality';
import { Button } from '../../../components/ui/Button';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatRoomFloor, formatRoomViewLabel } from '../../../constants/roomView';
import { isWholeUnit, lodgingKindLabel } from '../../property/constants/lodging';
import { displayStayDay } from '../stayDates';
import type { SelectedRoom } from '../roomSelection';

interface BookingSummaryProps {
  items: SelectedRoom[];
  checkInDate: string;
  checkOutDate: string;
  expectedCheckInTime: string;
  expectedCheckOutTime: string;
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
  items, checkInDate, checkOutDate, expectedCheckInTime, expectedCheckOutTime, nights, totalPrice,
  depositAmount, depositLabel, onRemoveItem, onEditItem, onContinue, busy, disabled,
}: BookingSummaryProps) {
  return (
    <aside className="booking-panel booking-summary" aria-labelledby="booking-summary-title">
      <h2 id="booking-summary-title" tabIndex={-1}>Đặt phòng của bạn</h2>
      <div className="booking-stay">
        <div><small>Nhận phòng dự kiến</small><strong>{displayStayDay(checkInDate)} · {expectedCheckInTime}</strong></div>
        <ArrowRight size={20} aria-hidden="true" />
        <div><small>Trả phòng dự kiến</small><strong>{displayStayDay(checkOutDate)} · {expectedCheckOutTime}</strong></div>
      </div>
      <p className="booking-summary__count" aria-live="polite"><span>{nights} đêm</span><strong>{items.length} phòng/căn</strong></p>

      {items.length === 0 ? (
        <div className="booking-summary__empty"><BedDouble size={27} strokeWidth={1.5} aria-hidden="true" /><p>Chưa có thông tin đặt phòng</p></div>
      ) : (
        <>
          <ol className="booking-summary__items">
            {items.map((item, index) => {
              const unitLabel = `${lodgingKindLabel(item.lodgingKind)} ${item.roomNumber || index + 1}`;
              const location = [item.roomZoneName, item.roomFloor != null ? formatRoomFloor(item.roomFloor) : undefined,
                formatRoomViewLabel(item.roomViewType)].filter(Boolean).join(' · ');
              return (
                <li key={item.selectionId}>
                  <div className="booking-summary__thumb"><RoomPhoto src={item.imageUrl} alt="" /></div>
                  <div className="booking-summary__item-copy">
                    {item.roomNumber ? (
                      <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--color-primary)] text-white text-[11px] font-mono font-bold">
                          <DoorOpen size={11} aria-hidden="true" /> {unitLabel}
                        </span>
                        {location && (
                          <span className="text-[11px] text-slate-500 font-medium">
                            {location}
                          </span>
                        )}
                      </div>
                    ) : (
                      <small>{unitLabel}</small>
                    )}
                    <strong>{item.roomTypeName}</strong>
                    {item.bedConfiguration && <p>{item.bedConfiguration}</p>}
                    <p>{item.adults} người lớn{item.children > 0 ? ` · ${item.children} trẻ em` : ''}</p>
                    <p>{formatCurrency(item.basePricePerNight)} {isWholeUnit(item.lodgingKind) ? '/ căn / đêm' : '/ đêm'}</p>
                    {onEditItem && <button type="button" className="text-link" onClick={() => onEditItem(item)} aria-label={`Chỉnh sửa số khách ${unitLabel}`}>Sửa số khách</button>}
                  </div>
                  {onRemoveItem && <button type="button" className="icon-button" aria-label={`Bỏ ${unitLabel}: ${item.roomTypeName}`} onClick={() => onRemoveItem(item)}><Trash2 size={17} /></button>}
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
          <p className="booking-notice text-sm">Hủy trước giờ nhận phòng dự kiến ít nhất 30 phút được hoàn đủ vào ví. Hủy muộn hơn, resort giữ 30% giá một đêm của các phòng trong đơn. Resort giữ phòng trong 2 giờ kể từ giờ nhận phòng dự kiến. Nếu bạn chưa nhận phòng khi hết hạn, đơn sẽ bị hủy và khoản đã thanh toán sẽ không được hoàn lại.</p>
          {onContinue && <Button className="booking-action" type="button" disabled={disabled} isLoading={busy} rightIcon={<ArrowRight size={18} aria-hidden="true" />} onClick={onContinue}>Tiếp tục</Button>}
        </>
      )}
    </aside>
  );
}
