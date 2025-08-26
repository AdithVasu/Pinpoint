import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { eventService } from '@/services/eventService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, Calendar, Users, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface Event {
  id: string;
  title: string;
  description: string;
  location_name: string;
  start_time: string;
  end_time: string;
  creator_id: string;
  attendee_count?: number;
}

export const EventsList = () => {
  const [myEvents, setMyEvents] = useState<Event[]>([]);
  const [attendingEvents, setAttendingEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const loadEvents = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Load events I created
      const { data: createdEvents, error: createdError } = await eventService.getMyEvents();
      if (createdError) throw createdError;

      // Load events I'm attending
      const { data: attendingEvents, error: attendingError } = await eventService.getAttendingEvents();
      if (attendingError) throw attendingError;

      setMyEvents(createdEvents || []);
      setAttendingEvents(attendingEvents || []);

    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadEvents();
    }
  }, [user]);

  // Polling for updates (replacing real-time subscriptions)
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      loadEvents();
    }, 30000); // Poll every 30 seconds

    return () => clearInterval(interval);
  }, [user]);

  if (!user) return null;

  if (loading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-2">
            <div className="h-24 bg-gray-200 rounded"></div>
            <div className="h-24 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 bg-background">
      <Tabs defaultValue="created" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="created">My Events ({myEvents.length})</TabsTrigger>
          <TabsTrigger value="attending">Attending ({attendingEvents.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="created" className="mt-4">
          {myEvents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No events created yet</p>
              <p className="text-sm">Tap on the map to create your first event!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myEvents.map(event => (
                <Card key={event.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">{event.title}</CardTitle>
                      <Badge variant="secondary">Creator</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-muted-foreground text-sm">{event.description}</p>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{event.location_name}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{format(new Date(event.start_time), 'MMM d, yyyy h:mm a')}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>{event.attendee_count} attending</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="attending" className="mt-4">
          {attendingEvents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No events attending yet</p>
              <p className="text-sm">Join events created by your friends!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {attendingEvents.map(event => (
                <Card key={event.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">{event.title}</CardTitle>
                      <Badge variant="outline">Attending</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-muted-foreground text-sm">{event.description}</p>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{event.location_name}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{format(new Date(event.start_time), 'MMM d, yyyy h:mm a')}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};