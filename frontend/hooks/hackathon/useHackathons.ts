import { useQuery } from '@tanstack/react-query';
import { hackathonApi } from '@/lib/api/hackathon.api';
import { queryKeys } from '@/constants/query-keys';

export function useHackathons() {
  return useQuery({
    queryKey: queryKeys.hackathon.lists(),
    queryFn: async () => {
      const response = await hackathonApi.findAll();
      return response;
    },
  });
}
