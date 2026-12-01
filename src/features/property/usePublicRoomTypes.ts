import { useQuery } from '@tanstack/react-query';
import { propertyApi } from './services/propertyApi';

export function usePublicRoomTypes() {
  return useQuery({
    queryKey: ['publicHotelRooms'],
    queryFn: async ({ signal }) => {
      const response = await propertyApi.getRoomTypes(undefined, { signal });
      if (!response.success) throw new Error(response.message);
      return (response.data ?? []).filter((room) => room.active !== false);
    },
    staleTime: 60_000,
    retry: false,
  });
}
