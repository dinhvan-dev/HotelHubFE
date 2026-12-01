import { getTodayString } from '../../utils/formatDate';

export function nextStayDay(date: string) {
  if (!isCalendarDay(date)) return '';
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + 1);
  return day.toISOString().slice(0, 10);
}

function isCalendarDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validStay(checkIn: string, checkOut: string) {
  return isCalendarDay(checkIn) && isCalendarDay(checkOut) && checkIn >= getTodayString() && checkOut > checkIn;
}

export function displayStayDay(date: string) {
  return isCalendarDay(date) ? date.split('-').reverse().join('/') : '—';
}
