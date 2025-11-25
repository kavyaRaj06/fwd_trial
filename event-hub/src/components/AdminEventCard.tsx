import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Users, Edit, Trash } from 'lucide-react';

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

interface AdminEventCardProps {
  event: Event;
  onEdit: (event: Event) => void;
  onDelete: (eventId: string) => void;
}

const AdminEventCard = ({ event, onEdit, onDelete }: AdminEventCardProps) => {
  const isFull = (event.registrations_count || 0) >= event.capacity;

  return (
    <Card className="overflow-hidden">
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
          {isFull && <Badge variant="destructive">Full</Badge>}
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
            {new Date(event.event_date).toLocaleDateString()}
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
      <CardFooter className="flex gap-2">
        <Button onClick={() => onEdit(event)} variant="outline" className="flex-1">
          <Edit className="h-4 w-4 mr-2" />
          Edit
        </Button>
        <Button onClick={() => onDelete(event.id)} variant="destructive" className="flex-1">
          <Trash className="h-4 w-4 mr-2" />
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
};

export default AdminEventCard;
