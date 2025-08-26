import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useEventNotifications } from '@/hooks/useEventNotifications';
import { eventService } from '@/services/eventService';
import { useToast } from '@/components/ui/use-toast';
import { Navigation } from '@/components/Navigation';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { LoadingScreen } from '@/components/LoadingScreen';
import { MainLayout } from '@/components/MainLayout';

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

const Index = () => {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  
  // Initialize real-time notifications
  useEventNotifications();
  
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showEventDetails, setShowEventDetails] = useState(false);
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [createEventLocation, setCreateEventLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [isJoiningEvent, setIsJoiningEvent] = useState(false);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  // Load events when user is authenticated
  useEffect(() => {
    if (user) {
      loadEvents();
    }
  }, [user]);

  const loadEvents = async () => {
    if (!user) return;

    try {
      const { data, error } = await eventService.getEvents();
      if (error) throw error;

      const eventsWithDetails = data?.map(event => ({
        ...event,
        is_creator: event.creator_id === user.id
      })) || [];

      setEvents(eventsWithDetails);
    } catch (error) {
      console.error('Error loading events:', error);
      toast({
        title: "Error",
        description: "Failed to load events",
        variant: "destructive",
      });
    }
  };


  const handleMapClick = (lat: number, lng: number) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to create events",
        variant: "destructive",
      });
      return;
    }

    setCreateEventLocation({ lat, lng });
    setShowCreateEvent(true);
  };

  const handleCreateEvent = async (eventData: {
    title: string;
    description: string;
    location_name: string;
    latitude: number;
    longitude: number;
    start_time: string;
    end_time: string;
  }) => {
    if (!user) return;

    setIsCreatingEvent(true);
    try {
      const { error } = await eventService.createEvent(eventData);
      if (error) throw error;

      toast({
        title: "Event Created!",
        description: "Your event has been created successfully",
      });

      setShowCreateEvent(false);
      setCreateEventLocation(null);
      loadEvents(); // Reload events
    } catch (error) {
      console.error('Error creating event:', error);
      toast({
        title: "Error",
        description: "Failed to create event",
        variant: "destructive",
      });
    } finally {
      setIsCreatingEvent(false);
    }
  };

  const handleEventClick = async (event: Event) => {
    // For now, show event without attendee details
    setSelectedEvent(event);
    setShowEventDetails(true);
  };

  const handleJoinEvent = async (eventId: string) => {
    if (!user) return;

    setIsJoiningEvent(true);
    try {
      const { error } = await eventService.joinEvent(eventId);
      if (error) {
        if (error.message?.includes('already')) {
          toast({
            title: "Already Joined",
            description: "You're already attending this event",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Error",
            description: error.message || "Failed to join event",
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Joined Event!",
          description: "You've successfully joined the event",
        });
        setShowEventDetails(false);
        loadEvents(); // Reload events
      }
    } catch (error) {
      console.error('Error joining event:', error);
      toast({
        title: "Error",
        description: "Failed to join event",
        variant: "destructive",
      });
    } finally {
      setIsJoiningEvent(false);
    }
  };


  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return (
      <>
        <Navigation 
          pendingRequestsCount={0} 
          onPendingCountChange={() => {}}
        />
        <WelcomeScreen />
      </>
    );
  }

  return (
    <MainLayout
      events={events}
      onEventClick={handleEventClick}
      onMapClick={handleMapClick}
      onCreateEvent={handleCreateEvent}
      onJoinEvent={handleJoinEvent}
      selectedEvent={selectedEvent}
      showEventDetails={showEventDetails}
      setShowEventDetails={setShowEventDetails}
      showCreateEvent={showCreateEvent}
      setShowCreateEvent={setShowCreateEvent}
      createEventLocation={createEventLocation}
      isCreatingEvent={isCreatingEvent}
      isJoiningEvent={isJoiningEvent}
      pendingRequestsCount={pendingRequestsCount}
      onPendingCountChange={setPendingRequestsCount}
    />
  );
};

export default Index;