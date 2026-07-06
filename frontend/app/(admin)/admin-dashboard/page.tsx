'use client';

import { useState } from 'react';
import { useHackathons } from '@/hooks/hackathon/useHackathons';
import { useDeleteHackathon } from '@/hooks/hackathon/useHackathonMutations';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { HackathonFormDialog } from '@/components/forms/HackathonFormDialog';

export default function AdminDashboardPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingHackathon, setEditingHackathon] = useState<any>(null);

  const { data: hackathons, isLoading } = useHackathons();
  const deleteMutation = useDeleteHackathon();

  const handleCreateNew = () => {
    setEditingHackathon(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (hackathon: any) => {
    setEditingHackathon(hackathon);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this hackathon?')) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading hackathons...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hackathons Management</h1>
          <p className="text-muted-foreground">Create, edit, and manage hackathon events.</p>
        </div>
        <Button onClick={handleCreateNew}>
          <Plus className="mr-2 h-4 w-4" />
          Create Hackathon
        </Button>
      </div>

      {hackathons?.length === 0 ? (
        <Card className="flex flex-col items-center justify-center h-64 text-center">
          <CardTitle className="mb-2 text-xl text-muted-foreground">No hackathons available</CardTitle>
          <CardDescription>Click the button above to create the first hackathon.</CardDescription>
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
              <CardFooter className="flex justify-end space-x-2">
                <Button variant="outline" size="icon" onClick={() => handleEdit(hackathon)}>
                  <Edit className="h-4 w-4" />
                  <span className="sr-only">Edit</span>
                </Button>
                <Button variant="destructive" size="icon" onClick={() => handleDelete(hackathon.id)}>
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Delete</span>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <HackathonFormDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        initialData={editingHackathon}
      />
    </div>
  );
}
