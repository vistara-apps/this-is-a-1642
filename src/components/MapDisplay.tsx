import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Truck } from 'lucide-react';
import { Location, RouteInfo } from '../types';

interface MapDisplayProps {
  variant?: 'interactive' | 'static';
  pickupLocation?: Location;
  dropoffLocation?: Location;
  courierLocation?: { lat: number; lng: number };
  onLocationSelect?: (location: { lat: number; lng: number; address: string }) => void;
  className?: string;
}

export function MapDisplay({ 
  variant = 'interactive',
  pickupLocation,
  dropoffLocation,
  courierLocation,
  onLocationSelect,
  className = ''
}: MapDisplayProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);

  // Mock map implementation (in production, you'd use Google Maps, Mapbox, etc.)
  useEffect(() => {
    // Simulate map loading
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const handleMapClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (variant === 'static' || !onLocationSelect) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Mock coordinate conversion (in production, use actual map API)
    const lat = 40.7128 + (y - rect.height / 2) * 0.001;
    const lng = -74.0060 + (x - rect.width / 2) * 0.001;
    
    onLocationSelect({
      lat,
      lng,
      address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`
    });
  };

  const calculateRoute = () => {
    if (!pickupLocation || !dropoffLocation) return;

    // Mock route calculation
    const distance = Math.random() * 10000 + 1000; // 1-11 km
    const duration = distance / 8.33; // ~30 km/h average speed
    
    setRouteInfo({
      distance,
      duration,
      polyline: 'mock_polyline_data',
      steps: [
        {
          instruction: 'Head north on Main St',
          distance: distance * 0.3,
          duration: duration * 0.3,
          startLocation: pickupLocation.coordinates,
          endLocation: { lat: pickupLocation.coordinates.lat + 0.001, lng: pickupLocation.coordinates.lng }
        },
        {
          instruction: 'Turn right on Oak Ave',
          distance: distance * 0.4,
          duration: duration * 0.4,
          startLocation: { lat: pickupLocation.coordinates.lat + 0.001, lng: pickupLocation.coordinates.lng },
          endLocation: { lat: pickupLocation.coordinates.lat + 0.002, lng: pickupLocation.coordinates.lng + 0.001 }
        },
        {
          instruction: 'Arrive at destination',
          distance: distance * 0.3,
          duration: duration * 0.3,
          startLocation: { lat: pickupLocation.coordinates.lat + 0.002, lng: pickupLocation.coordinates.lng + 0.001 },
          endLocation: dropoffLocation.coordinates
        }
      ]
    });
  };

  useEffect(() => {
    if (pickupLocation && dropoffLocation) {
      calculateRoute();
    }
  }, [pickupLocation, dropoffLocation]);

  if (!isLoaded) {
    return (
      <div className={`bg-gray-100 rounded-lg flex items-center justify-center ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative bg-gray-100 rounded-lg overflow-hidden ${className}`}>
      {/* Mock Map Display */}
      <div 
        ref={mapRef}
        className="w-full h-full bg-gradient-to-br from-green-100 to-blue-100 relative cursor-pointer"
        onClick={handleMapClick}
      >
        {/* Grid pattern to simulate map */}
        <div className="absolute inset-0 opacity-20">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#666" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Pickup Location */}
        {pickupLocation && (
          <div className="absolute top-1/4 left-1/3 transform -translate-x-1/2 -translate-y-1/2">
            <div className="bg-green-500 rounded-full p-2 shadow-lg">
              <MapPin className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white px-2 py-1 rounded shadow-md text-xs mt-1 whitespace-nowrap">
              Pickup
            </div>
          </div>
        )}

        {/* Dropoff Location */}
        {dropoffLocation && (
          <div className="absolute top-3/4 right-1/3 transform translate-x-1/2 -translate-y-1/2">
            <div className="bg-red-500 rounded-full p-2 shadow-lg">
              <MapPin className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white px-2 py-1 rounded shadow-md text-xs mt-1 whitespace-nowrap">
              Dropoff
            </div>
          </div>
        )}

        {/* Courier Location */}
        {courierLocation && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className="bg-blue-500 rounded-full p-2 shadow-lg animate-pulse">
              <Truck className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white px-2 py-1 rounded shadow-md text-xs mt-1 whitespace-nowrap">
              Courier
            </div>
          </div>
        )}

        {/* Route Line */}
        {pickupLocation && dropoffLocation && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <line
              x1="33%"
              y1="25%"
              x2="67%"
              y2="75%"
              stroke="#3B82F6"
              strokeWidth="3"
              strokeDasharray="5,5"
              className="animate-pulse"
            />
          </svg>
        )}

        {/* Map Controls */}
        {variant === 'interactive' && (
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            <button className="bg-white p-2 rounded shadow-md hover:bg-gray-50">
              <Navigation className="w-4 h-4" />
            </button>
            <button className="bg-white p-2 rounded shadow-md hover:bg-gray-50">
              +
            </button>
            <button className="bg-white p-2 rounded shadow-md hover:bg-gray-50">
              -
            </button>
          </div>
        )}
      </div>

      {/* Route Information */}
      {routeInfo && (
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3 max-w-xs">
          <div className="flex items-center gap-2 mb-2">
            <Navigation className="w-4 h-4 text-blue-600" />
            <span className="font-semibold text-sm">Route Info</span>
          </div>
          <div className="text-xs text-gray-600 space-y-1">
            <div>Distance: {(routeInfo.distance / 1000).toFixed(1)} km</div>
            <div>Duration: {Math.round(routeInfo.duration / 60)} min</div>
          </div>
        </div>
      )}

      {/* Click instruction for interactive maps */}
      {variant === 'interactive' && !pickupLocation && !dropoffLocation && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-white bg-opacity-90 rounded-lg p-4 text-center">
            <MapPin className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600 text-sm">Click on the map to select a location</p>
          </div>
        </div>
      )}
    </div>
  );
}
