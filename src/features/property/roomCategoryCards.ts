import { isWholeUnit } from './constants/lodging';
import type { RoomTypeResponse } from './types/room.types';

export interface RoomCategoryCard {
  id: string;
  name: string;
  tierLevel?: number;
  image?: string;
  startingPrice: number;
}

export function groupRoomCategoryCards(roomTypes: RoomTypeResponse[]): RoomCategoryCard[] {
  const groups = new Map<string, RoomCategoryCard>();

  for (const room of roomTypes) {
    const id = room.roomCategoryId;
    if (!id || !room.roomCategoryName || isWholeUnit(room.lodgingKind) || room.active === false) continue;
    const image = room.coverImageUrl || room.imageUrl;
    const card = groups.get(id);
    if (card) {
      card.startingPrice = Math.min(card.startingPrice, room.basePrice);
      if (!card.image) card.image = image;
    } else {
      groups.set(id, {
        id,
        name: room.roomCategoryName,
        tierLevel: room.tierLevel,
        image,
        startingPrice: room.basePrice,
      });
    }
  }

  return [...groups.values()].sort((a, b) =>
    (a.tierLevel ?? Infinity) - (b.tierLevel ?? Infinity) || a.name.localeCompare(b.name, 'vi'),
  );
}
