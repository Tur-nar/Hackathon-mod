'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { hackathonApi } from '@/lib/api/hackathon.api';
import { queryKeys } from '@/constants/query-keys';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function DashboardPage() {
  const queryClient = useQueryClient();

  const { data: hackathons, isLoading } = useQuery({
    queryKey: queryKeys.hackathon.lists(),
    queryFn: hackathonApi.findAll,
  });

  const joinMutation = useMutation({
    mutationFn: hackathonApi.join,
    onSuccess: () => {
      toast.success('Successfully joined the hackathon!');
      queryClient.invalidateQueries({ queryKey: queryKeys.hackathon.lists() });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to join the hackathon');
    },
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading hackathons...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Available Hackathons</h1>
        <p className="text-muted-foreground">Find and join active hackathons.</p>
      </div>

      {hackathons?.length === 0 ? (
        <Card className="flex flex-col items-center justify-center h-64 text-center">
          <CardTitle className="mb-2 text-xl text-muted-foreground">No hackathons available</CardTitle>
          <CardDescription>Check back later for new events.</CardDescription>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {hackathons?.map((hackathon) => (
            <Card key={hackathon.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">{hackathon.name}</CardTitle>
                  {hackathon.isActive ? (
                    <Badge variant="default" className="bg-green-500 hover:bg-green-600">Active</Badge>
                  ) : (
                    <Badge variant="secondary">Ended</Badge>
                  )}
                </div>
                <CardDescription>
                  {new Date(hackathon.startDate).toLocaleDateString()} - {new Date(hackathon.endDate).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground line-clamp-3">{hackathon.description}</p>
                <div className="mt-4 text-sm font-medium">
                  Participants: {hackathon._count?.participants || 0}
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  onClick={() => joinMutation.mutate(hackathon.id)}
                  disabled={!hackathon.isActive || joinMutation.isPending}
                >
                  Join Hackathon
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
