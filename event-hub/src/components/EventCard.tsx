import { useState, useEffect } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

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

interface EventCardProps {
  event: Event;
  onRegister: (eventId: string) => void;
  userId: string;
}

const EventCard = ({ event, onRegister, userId }: EventCardProps) => {
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkRegistration();
  }, [event.id, userId]);

  const checkRegistration = async () => {
    const { data } = await supabase
      .from('event_registrations')
      .select('id')
      .eq('event_id', event.id)
      .eq('user_id', userId)
      .single();

    setIsRegistered(!!data);
  };

  const isFull = (event.registrations_count || 0) >= event.capacity;

  const handleRegister = async () => {
    setLoading(true);
    await onRegister(event.id);
    await checkRegistration();
    setLoading(false);
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      {event.image_url && (
        <div className="h-48 overflow-hidden">
          <img
            src={event.image_url}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-xl">{event.title}</CardTitle>
          {isFull && (
            <Badge variant="destructive" className="shrink-0">
              Full
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {event.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {event.description}
          </p>
        )}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {new Date(event.event_date).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {event.location}
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="h-4 w-4" />
            {event.registrations_count || 0} / {event.capacity} registered
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          onClick={handleRegister}
          disabled={isFull || isRegistered || loading}
          className="w-full"
        >
          {loading
            ? 'Registering...'
            : isRegistered
            ? 'Already Registered'
            : isFull
            ? 'No Seats Available'
            : 'Register for Event'}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default EventCard;
