export interface Hackathon {
  id: string;
  name: string;
  description: string;
  startDate: string | Date;
  endDate: string | Date;
  isActive: boolean;
  authorId: string;
  createdAt: string | Date;
  updatedAt: string | Date;
  author: {
    id: string;
    name: string;
    email: string;
  };
  _count: {
    participants: number;
  };
}

export interface CreateHackathonDto {
  name: string;
  description: string;
  startsAt: string | Date;
  endAt: string | Date;
  isActive: boolean;
}

export interface UpdateHackathonDto extends Partial<CreateHackathonDto> {}

export interface HackathonParticipant {
  id: string;
  hackathonId: string;
  userId: string;
  joinedAt: string | Date;
}
