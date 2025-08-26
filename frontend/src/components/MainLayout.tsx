import { useState } from 'react';
import { Navigation } from './Navigation';
import { MapView } from './MapView';
import { EventsList } from './EventsList';
import { EventDetails } from './EventDetails';
import { CreateEventDialog } from './CreateEventDialog';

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

interface MainLayoutProps {
  events: Event[];
  onEventClick: (event: Event) => void;
  onMapClick: (lat: number, lng: number) => void;
  onCreateEvent: (eventData: {
    title: string;
    description: string;
    location_name: string;
    latitude: number;
    longitude: number;
    start_time: string;
    end_time: string;
  }) => void;
  onJoinEvent: (eventId: string) => void;
  selectedEvent: Event | null;
  showEventDetails: boolean;
  setShowEventDetails: (show: boolean) => void;
  showCreateEvent: boolean;
  setShowCreateEvent: (show: boolean) => void;
  createEventLocation: { lat: number; lng: number } | null;
  isCreatingEvent: boolean;
  isJoiningEvent: boolean;
  pendingRequestsCount: number;
  onPendingCountChange: (count: number) => void;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  events,
  onEventClick,
  onMapClick,
  onCreateEvent,
  onJoinEvent,
  selectedEvent,
  showEventDetails,
  setShowEventDetails,
  showCreateEvent,
  setShowCreateEvent,
  createEventLocation,
  isCreatingEvent,
  isJoiningEvent,
  pendingRequestsCount,
  onPendingCountChange,
}) => {
  return (
    <div className="h-screen flex flex-col">
      <Navigation 
        pendingRequestsCount={pendingRequestsCount}
        onPendingCountChange={onPendingCountChange}
        onCreateEvent={() => setShowCreateEvent(true)}
      />
      
      <div className="flex-1 flex">
        {/* Map Section */}
        <div className="flex-1 relative">
          <MapView
            events={events}
            onEventClick={onEventClick}
            onMapClick={onMapClick}
          />
        </div>
        
        {/* Events List Section */}
        <div className="w-80 border-l bg-background overflow-hidden">
          <EventsList />
        </div>
      </div>

      <EventDetails
        event={selectedEvent}
        open={showEventDetails}
        onOpenChange={setShowEventDetails}
        onJoinEvent={onJoinEvent}
        isJoining={isJoiningEvent}
      />

      <CreateEventDialog
        open={showCreateEvent}
        onOpenChange={setShowCreateEvent}
        latitude={createEventLocation?.lat || null}
        longitude={createEventLocation?.lng || null}
        onCreateEvent={onCreateEvent}
        isCreating={isCreatingEvent}
      />
    </div>
  );
};