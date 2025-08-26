import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useToast } from '@/components/ui/use-toast';
import { MapPin, Calendar, Clock, Users, UserPlus } from 'lucide-react';
import { format } from 'date-fns';

interface Event {
  id: string;
  title: string;
  description: string;
  location_name: string;
  latitude: number;
  longitude: number;
  start_time: string;
  end_time: string;
  creator_id: string;
  attendee_count?: number;
  is_creator?: boolean;
  attendees?: Array<{
    id: string;
    full_name: string;
    username: string;
  }>;
}

interface EventDetailsProps {
  event: Event | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onJoinEvent: (eventId: string) => void;
  isJoining: boolean;
}

export const EventDetails: React.FC<EventDetailsProps> = ({
  event,
  open,
  onOpenChange,
  onJoinEvent,
  isJoining
}) => {
  const { toast } = useToast();

  if (!event) return null;

  const startDate = new Date(event.start_time);
  const endDate = new Date(event.end_time);

  const handleJoin = () => {
    onJoinEvent(event.id);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`Check out this event: ${event.title} at ${event.location_name}`);
    toast({
      title: "Link copied!",
      description: "Event details copied to clipboard",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-accent" />
            {event.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {event.description && (
            <div>
              <p className="text-muted-foreground">{event.description}</p>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>{event.location_name}</span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>{format(startDate, 'PPP')}</span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>
                {format(startDate, 'p')} - {format(endDate, 'p')}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>{event.attendee_count || 0} attending</span>
            </div>
          </div>

          {event.attendees && event.attendees.length > 0 && (
            <div>
              <h4 className="font-medium mb-2">Attendees</h4>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {event.attendees.map((attendee) => (
                  <div key={attendee.id} className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                        {attendee.full_name?.charAt(0) || attendee.username.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm">
                      {attendee.full_name || attendee.username}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            {event.is_creator ? (
              <Badge variant="outline" className="bg-primary/10 text-primary">
                Your Event
              </Badge>
            ) : (
              <Button
                onClick={handleJoin}
                disabled={isJoining}
                className="flex items-center gap-2"
                variant="success"
              >
                <UserPlus className="h-4 w-4" />
                {isJoining ? 'Joining...' : 'Join Event'}
              </Button>
            )}
            
            <Button 
              variant="outline" 
              onClick={handleShare}
              className="flex-1"
            >
              Share
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};