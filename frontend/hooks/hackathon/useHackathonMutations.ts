import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hackathonApi } from '@/lib/api/hackathon.api';
import { queryKeys } from '@/constants/query-keys';
import { toast } from 'sonner';

export function useJoinHackathon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await hackathonApi.join(id);
      return response;
    },
    onSuccess: () => {
      toast.success('Successfully joined hackathon');
      queryClient.invalidateQueries({ queryKey: queryKeys.hackathon.lists() });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to join hackathon');
    },
  });
}

export function useCreateHackathon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Parameters<typeof hackathonApi.create>[0]) => {
      const response = await hackathonApi.create(data);
      return response;
    },
    onSuccess: () => {
      toast.success('Hackathon created successfully');
      queryClient.invalidateQueries({ queryKey: queryKeys.hackathon.lists() });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to create hackathon');
    },
  });
}

export function useUpdateHackathon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Parameters<typeof hackathonApi.update>[1] }) => {
      const response = await hackathonApi.update(id, data);
      return response;
    },
    onSuccess: () => {
      toast.success('Hackathon updated successfully');
      queryClient.invalidateQueries({ queryKey: queryKeys.hackathon.lists() });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update hackathon');
    },
  });
}

export function useDeleteHackathon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await hackathonApi.remove(id);
    },
    onSuccess: () => {
      toast.success('Hackathon deleted successfully');
      queryClient.invalidateQueries({ queryKey: queryKeys.hackathon.lists() });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to delete hackathon');
    },
  });
}
