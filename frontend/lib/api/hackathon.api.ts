import { apiClient } from './client';
import { CreateHackathonDto, Hackathon, HackathonParticipant, UpdateHackathonDto } from '../../types/hackathon.types';

export const hackathonApi = {
  findAll: async (): Promise<Hackathon[]> => {
    const { data } = await apiClient.get('/hackathon');
    return data?.data;
  },

  findOne: async (id: string): Promise<Hackathon> => {
    const { data } = await apiClient.get(`/hackathon/${id}`);
    return data;
  },

  create: async (dto: CreateHackathonDto): Promise<Hackathon> => {
    const { data } = await apiClient.post('/hackathon', dto);
    return data;
  },

  update: async (id: string, dto: UpdateHackathonDto): Promise<Hackathon> => {
    const { data } = await apiClient.patch(`/hackathon/${id}`, dto);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/hackathon/${id}`);
  },

  join: async (id: string): Promise<HackathonParticipant> => {
    const { data } = await apiClient.post(`/hackathon/${id}/join`);
    return data;
  },
};
