import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus } from 'lucide-react';
import EventForm from '@/components/EventForm';
import AdminEventCard from '@/components/AdminEventCard';
import { useToast } from '@/hooks/use-toast';

interface Event {
  id: string;
  title: string;
  description: string | null;
  location: string;
  event_date: string;
  capacity: number;
  image_url: string | null;
  registrations_count?: number;
}

const Admin = () => {
  const { user, isAdmin } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!user || !isAdmin) {
      navigate('/');
      return;
    }
    fetchEvents();
  }, [user, isAdmin, navigate]);

  const fetchEvents = async () => {
    const { data, error } = await supabase
      .from('events')
      .select(`
        *,
        event_registrations(count)
      `)
      .order('event_date', { ascending: true });

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      return;
    }

    const eventsWithCount = data.map(event => ({
      ...event,
      registrations_count: event.event_registrations[0]?.count || 0,
    }));

    setEvents(eventsWithCount);
  };

  const handleDelete = async (eventId: string) => {
    const { error } = await supabase.from('events').delete().eq('id', eventId);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Success',
      description: 'Event deleted successfully',
    });

    fetchEvents();
  };

  const handleFormClose = () => {
    setIsCreating(false);
    setEditingEvent(null);
    fetchEvents();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <header className="border-b bg-background/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Events
          </Button>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Event
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {(isCreating || editingEvent) && (
          <EventForm
            event={editingEvent}
            onClose={handleFormClose}
            userId={user!.id}
          />
        )}

        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Manage Events</h2>
          <p className="text-muted-foreground">Create, edit, and delete events</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <AdminEventCard
              key={event.id}
              event={event}
              onEdit={setEditingEvent}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </main>
    </div>
  );
};

export default Admin;
