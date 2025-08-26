import { useEffect, useRef, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { MapPin, Plus, Users, Clock } from 'lucide-react';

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
}

interface MapViewProps {
  events: Event[];
  onEventClick: (event: Event) => void;
  onMapClick: (lat: number, lng: number) => void;
}

// Hardcoded API key for simplicity
const GOOGLE_MAPS_API_KEY = "AIzaSyBEFsoPD4eLmVJf9W9QI_JkU8hhyta5VKY";

// Global loader instance to prevent multiple instantiations
let globalLoader: Loader | null = null;
let isGoogleMapsLoaded = false;

export const MapView: React.FC<MapViewProps> = ({ events, onEventClick, onMapClick }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [currentApiKey, setCurrentApiKey] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Auto-initialize with hardcoded API key
  useEffect(() => {
    if (GOOGLE_MAPS_API_KEY && !isLoaded && !isLoading && !currentApiKey) {
      console.log('Auto-initializing with hardcoded API key');
      initializeMap(GOOGLE_MAPS_API_KEY);
    }
  }, []);

  const initializeMap = async (apiKey: string) => {
    console.log('Initializing map with API key');
    setIsLoading(true);
    setError(null);
    
    if (!mapRef.current || !apiKey.trim()) {
      setIsLoading(false);
      setError('Missing API key or map container');
      return;
    }

    try {
      // Check if Google Maps is already loaded
      if (typeof window !== 'undefined' && window.google && window.google.maps) {
        console.log('Google Maps already loaded, using existing instance');
        isGoogleMapsLoaded = true;
        setCurrentApiKey(apiKey.trim());
        
        // Get user location and create map
        await getUserLocationAndCreateMap();
        return;
      }

      // Only create a new loader if one doesn't exist and Maps isn't loaded
      if (!globalLoader && !isGoogleMapsLoaded) {
        console.log('Creating new Google Maps loader...');
        globalLoader = new Loader({
          apiKey: apiKey.trim(),
          version: 'weekly',
          libraries: ['places']
        });
      }

      if (!globalLoader) {
        throw new Error('Failed to create or access Google Maps loader');
      }

      console.log('Loading Google Maps API...');
      
      // Load the API
      await globalLoader.load();
      console.log('Google Maps API loaded successfully');
      isGoogleMapsLoaded = true;

      // Set the current API key
      setCurrentApiKey(apiKey.trim());

      // Get user location and create map
      await getUserLocationAndCreateMap();
    } catch (error) {
      console.error('Google Maps loading error:', error);
      setError(error instanceof Error ? error.message : 'Failed to load Google Maps');
      
      let errorMessage = "Failed to load Google Maps.";
      if (error instanceof Error) {
        if (error.message.includes('ApiNotActivatedMapError')) {
          errorMessage = "Google Maps API is not activated. Please enable it in Google Cloud Console.";
        } else if (error.message.includes('InvalidKeyMapError')) {
          errorMessage = "Invalid API key. Please check your Google Maps API key.";
        } else if (error.message.includes('RefererNotAllowedMapError')) {
          errorMessage = "API key restrictions prevent loading from this domain.";
        } else if (error.message.includes('QuotaExceededError')) {
          errorMessage = "API quota exceeded. Please check your Google Cloud billing.";
        } else if (error.message.includes('Loader must not be called again')) {
          errorMessage = "Google Maps is already loading. Please wait a moment and try again.";
        }
      }
      
      toast({
        title: "Map Loading Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getUserLocationAndCreateMap = async () => {
    // Get user's location with timeout
    const getUserLocation = (): Promise<{ lat: number; lng: number }> => {
      return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error('Geolocation not supported'));
          return;
        }

        const timeoutId = setTimeout(() => {
          reject(new Error('Location request timeout'));
        }, 10000);

        navigator.geolocation.getCurrentPosition(
          (position) => {
            clearTimeout(timeoutId);
            resolve({
              lat: position.coords.latitude,
              lng: position.coords.longitude
            });
          },
          (error) => {
            clearTimeout(timeoutId);
            reject(error);
          },
          {
            enableHighAccuracy: true,
            timeout: 8000,
            maximumAge: 300000
          }
        );
      });
    };

    let mapCenter = { lat: 37.7749, lng: -122.4194 }; // Default to SF

    try {
      console.log('Requesting user location...');
      const userLocation = await getUserLocation();
      mapCenter = userLocation;
      console.log('Got user location:', userLocation);
    } catch (locationError) {
      console.log('Using default location due to:', locationError);
      toast({
        title: "Location Access",
        description: "Using default location. Allow location access for better experience.",
        variant: "default",
      });
    }

    // Create the map
    createMap(mapCenter.lat, mapCenter.lng);
  };

  const createMap = (lat: number, lng: number) => {
    console.log('Creating map at coordinates:', { lat, lng });
    if (!mapRef.current) {
      console.log('MapRef not available');
      return;
    }

    try {
      mapInstance.current = new google.maps.Map(mapRef.current, {
        center: { lat, lng },
        zoom: 13,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
        zoomControl: true,
        gestureHandling: 'greedy', // Enable all gestures
        disableDefaultUI: false, // Keep default UI
        styles: [
          {
            featureType: 'all',
            elementType: 'geometry',
            stylers: [{ color: '#f5f5f5' }]
          },
          {
            featureType: 'water',
            elementType: 'geometry',
            stylers: [{ color: '#e3f2fd' }] // Light blue for water
          },
          {
            featureType: 'road',
            elementType: 'geometry',
            stylers: [{ color: '#ffffff' }]
          }
        ]
      });

      // Add click listener for creating events
      mapInstance.current.addListener('click', (e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
          const lat = e.latLng.lat();
          const lng = e.latLng.lng();
          onMapClick(lat, lng);
        }
      });

      console.log('Map created successfully');
      setIsLoaded(true);
      setError(null);
      
      // Load existing events if any
      if (events.length > 0) {
        loadEventMarkers();
      }
      
    } catch (mapError) {
      console.error('Error creating map:', mapError);
      setError('Failed to create map instance');
    }
  };

  const createEventMarker = (event: Event) => {
    if (!mapInstance.current) return null;

    try {
      const marker = new google.maps.Marker({
        position: { lat: event.latitude, lng: event.longitude },
        map: mapInstance.current,
        title: event.title,
        icon: {
          url: 'data:image/svg+xml;base64,' + btoa(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="14" fill="${event.is_creator ? '#3b82f6' : '#ef4444'}" stroke="white" stroke-width="2"/>
              <circle cx="16" cy="16" r="6" fill="white"/>
            </svg>
          `),
          scaledSize: new google.maps.Size(32, 32),
          anchor: new google.maps.Point(16, 16)
        }
      });

      marker.addListener('click', () => {
        onEventClick(event);
      });

      return marker;
    } catch (markerError) {
      console.error('Error creating marker:', markerError);
      return null;
    }
  };

  const loadEventMarkers = () => {
    if (!isLoaded || !mapInstance.current) return;

    // Clear existing markers
    markersRef.current.forEach(marker => {
      try {
        marker.setMap(null);
      } catch (e) {
        console.warn('Error removing marker:', e);
      }
    });
    markersRef.current = [];

    // Create new markers
    events.forEach(event => {
      const marker = createEventMarker(event);
      if (marker) {
        markersRef.current.push(marker);
      }
    });
  };

  // Load event markers when events change
  useEffect(() => {
    loadEventMarkers();
  }, [events, isLoaded]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      markersRef.current.forEach(marker => {
        try {
          marker.setMap(null);
        } catch (e) {
          console.warn('Error cleaning up marker:', e);
        }
      });
    };
  }, []);

  const handleApiKeySubmit = () => {
    const trimmedKey = apiKeyInput.trim();
    if (trimmedKey) {
      initializeMap(trimmedKey);
    }
  };

  const handleReset = () => {
    setIsLoaded(false);
    setIsLoading(false);
    setError(null);
    setCurrentApiKey('');
    setApiKeyInput('');
    
    // Clear markers
    markersRef.current.forEach(marker => {
      try {
        marker.setMap(null);
      } catch (e) {
        console.warn('Error clearing marker:', e);
      }
    });
    markersRef.current = [];
    
    // Clear map instance
    mapInstance.current = null;
    
    // Reset global loader state if needed
    globalLoader = null;
    isGoogleMapsLoaded = false;
  };

  return (
    <div className="relative w-full h-full">
      {/* Map container - ensure it's visible and interactive */}
      <div 
        ref={mapRef} 
        className="w-full h-full rounded-lg"
        style={{ 
          minHeight: '400px',
          backgroundColor: '#e8f4fd', // Light blue background while loading
          position: 'relative',
          zIndex: 1
        }}
      />
      
      {/* Loading overlay */}
      {(isLoading || (!isLoaded && currentApiKey)) && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-20"
             style={{ pointerEvents: 'none' }}>
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold mb-2">Loading Map...</h3>
            <p className="text-gray-600 text-sm">
              {isLoading ? 'Initializing Google Maps...' : 'Setting up your interactive map'}
            </p>
          </div>
        </div>
      )}
      
      {/* Error overlay */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/95 z-30">
          <Card className="w-full max-w-md mx-4">
            <CardContent className="p-6 space-y-4">
              <div className="text-center">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-red-800">Map Error</h3>
                <p className="text-red-600 text-sm mb-4">
                  {error}
                </p>
              </div>
              
              <Button 
                onClick={handleReset}
                variant="outline"
                className="w-full"
              >
                Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
      
      {/* API Key input overlay */}
      {!isLoaded && !currentApiKey && !isLoading && !error && !GOOGLE_MAPS_API_KEY && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/95 z-20">
          <Card className="w-full max-w-md mx-4">
            <CardContent className="p-6 space-y-4">
              <div className="text-center">
                <MapPin className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Setup Google Maps</h3>
                <p className="text-gray-600 text-sm mb-4">
                  Enter your Google Maps API key to view the interactive map
                </p>
              </div>
              
              <div className="space-y-3">
                <Input
                  type="password"
                  placeholder="Google Maps API Key"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleApiKeySubmit()}
                />
                <Button 
                  onClick={handleApiKeySubmit}
                  className="w-full"
                  disabled={!apiKeyInput.trim() || isLoading}
                >
                  {isLoading ? 'Loading...' : 'Load Map'}
                </Button>
              </div>
              
              <div className="text-xs text-gray-500 text-center space-y-2">
                <p>
                  Get your API key from the{' '}
                  <a 
                    href="https://console.cloud.google.com/apis/credentials" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Google Cloud Console
                  </a>
                </p>
                <p>Make sure to enable the Maps JavaScript API</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      
      {/* Map controls overlay */}
      {isLoaded && !error && (
        <>
          <div className="absolute top-4 left-4 right-4 pointer-events-none">
            <Card className="shadow-lg" style={{ pointerEvents: 'auto' }}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-blue-500" />
                    <span className="font-medium">Pinpoint Events</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span>Your Events</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span>Friends' Events</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="absolute bottom-4 right-4">
            <Button 
              className="rounded-full w-12 h-12 p-0 bg-blue-500 hover:bg-blue-600"
              onClick={() => toast({ title: "Tip", description: "Tap anywhere on the map to create an event!" })}
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>

          <div className="absolute bottom-4 left-4">
            <Button 
              variant="outline"
              size="sm"
              onClick={handleReset}
            >
              Reset Map
            </Button>
          </div>
        </>
      )}
    </div>
  );
};