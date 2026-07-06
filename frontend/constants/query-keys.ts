export const queryKeys = {
  auth: {
    session: ['auth', 'session'] as const,
  },
  hackathon: {
    all: ['hackathons'] as const,
    lists: () => [...queryKeys.hackathon.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.hackathon.all, 'detail', id] as const,
  },
};
