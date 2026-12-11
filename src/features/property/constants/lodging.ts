import type { LodgingKind } from '../types/room.types';

export const LODGING_KIND_LABELS: Record<LodgingKind, string> = {
  ROOM: 'Phòng',
  VILLA: 'Villa',
  BUNGALOW: 'Bungalow',
};

export const LODGING_KIND_OPTIONS = Object.entries(LODGING_KIND_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export type LodgingFilter = LodgingKind | '';

export function parseLodgingFilter(value: string | null): LodgingFilter {
  return value && Object.hasOwn(LODGING_KIND_LABELS, value) ? value as LodgingKind : '';
}

export function lodgingKindLabel(kind?: LodgingKind | null): string {
  return LODGING_KIND_LABELS[kind ?? 'ROOM'];
}

export function isWholeUnit(kind?: LodgingKind | null): boolean {
  return kind === 'VILLA' || kind === 'BUNGALOW';
}

export function readLodgingTypeFields(form: FormData) {
  return {
    lodgingKind: form.get('lodgingKind') as LodgingKind,
    bedroomCount: Number(form.get('bedroomCount')),
  };
}
