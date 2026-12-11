import { useQuery } from '@tanstack/react-query';
import { propertyApi } from './services/propertyApi';

export function useResortZones() {
  return useQuery({
    queryKey: ['resortZones'],
    queryFn: async () => {
      const response = await propertyApi.getResortZones();
      if (!response.success) throw new Error(response.message);
      return response.data ?? [];
    },
  });
}
