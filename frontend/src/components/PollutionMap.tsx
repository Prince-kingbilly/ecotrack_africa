import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import api from "@/lib/api";
import { AlertTriangle, MapPin, Filter, Activity, Eye, EyeOff } from "lucide-react";

// Fix default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Create pollution-specific markers
const makePollutionIcon = (severity: string, type: string) => {
  const colors = {
    'Critical': '#dc2626', // red
    'High': '#ea580c',     // orange-red
    'Medium': '#f59e0b',   // amber
    'Low': '#84cc16',      // lime
    'Minimal': '#22c55e'   // green
  };
  
  const icons = {
    'air': 'air',
    'water': 'water',
    'soil': 'soil',
    'noise': 'noise',
    'light': 'light',
    'chemical': 'chemical'
  };
  
  const color = colors[severity as keyof typeof colors] || '#6b7280';
  
  return L.divIcon({
    className: 'custom-pollution-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 6px rgba(0,0,0,0.4);
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          background-color: white;
          width: 8px;
          height: 8px;
          border-radius: 50%;
        "></div>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

// Mock pollution data for demonstration
const mockPollutionData = [
  {
    id: 1,
    type: 'air',
    severity: 'Critical',
    title: 'Air Quality Alert',
    description: 'Dangerous levels of PM2.5 detected',
    location: 'Kigali, Rwanda',
    lat: -1.9403,
    lng: 29.8739,
    status: 'Active',
    affected_area: '5km radius',
    created_at: '2026-04-08T10:30:00Z',
    reported_by: 'Environmental Monitor',
    measurements: {
      pm25: 250,
      pm10: 180,
      aqi: 350
    }
  },
  {
    id: 2,
    type: 'water',
    severity: 'High',
    title: 'Water Contamination',
    description: 'Industrial waste detected in river',
    location: 'Nairobi, Kenya',
    lat: -1.2921,
    lng: 36.8219,
    status: 'Investigating',
    affected_area: '2km stretch',
    created_at: '2026-04-08T08:15:00Z',
    reported_by: 'Community Member',
    measurements: {
      ph: 3.2,
      dissolved_oxygen: 2.1,
      bacteria: 'High'
    }
  },
  {
    id: 3,
    type: 'soil',
    severity: 'Medium',
    title: 'Soil Pollution',
    description: 'Chemical contamination in agricultural area',
    location: 'Accra, Ghana',
    lat: 5.6037,
    lng: -0.187,
    status: 'Monitoring',
    affected_area: '1 hectare',
    created_at: '2026-04-07T14:20:00Z',
    reported_by: 'Farmer',
    measurements: {
      heavy_metals: 'Elevated',
      pesticides: 'Detected'
    }
  },
  {
    id: 4,
    type: 'noise',
    severity: 'Low',
    title: 'Noise Pollution',
    description: 'Construction noise exceeding limits',
    location: 'Lagos, Nigeria',
    lat: 6.5244,
    lng: 3.3792,
    status: 'Resolved',
    affected_area: '500m radius',
    created_at: '2026-04-06T09:00:00Z',
    reported_by: 'Resident',
    measurements: {
      decibels: 85,
      duration: '4 hours'
    }
  },
  {
    id: 5,
    type: 'chemical',
    severity: 'Critical',
    title: 'Chemical Spill',
    description: 'Industrial chemical leak detected',
    location: 'Dar es Salaam, Tanzania',
    lat: -6.7924,
    lng: 39.2083,
    status: 'Emergency',
    affected_area: '1km radius',
    created_at: '2026-04-08T06:45:00Z',
    reported_by: 'Factory Worker',
    measurements: {
      chemical_type: 'Sulfuric Acid',
      concentration: 'High',
      ph: 1.5
    }
  }
];

const PollutionMap = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationLoading, setLocationLoading] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [showAffectedAreas, setShowAffectedAreas] = useState(true);

  // Fetch pollution incidents
  const { data: pollutionData, isLoading: pollutionLoading } = useQuery({
    queryKey: ['pollution-incidents'],
    queryFn: async () => {
      try {
        // Try to get real data from API
        const result = await api.get('/reports/pollution') as any;
        console.log('Pollution data from API:', result);
        return result.data || mockPollutionData;
      } catch (error) {
        console.log('Using mock pollution data, API error:', error);
        return mockPollutionData;
      }
    },
    staleTime: 30_000,
  });

  // Get user's geolocation
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          setLocationLoading(false);
        },
        (error) => {
          console.log("Location access denied, using default view:", error.message);
          setLocationLoading(false);
        }
      );
    } else {
      console.log("Geolocation not supported");
      setLocationLoading(false);
    }
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstance.current || locationLoading) return;

    const map = L.map(mapRef.current).setView(
      userLocation ? [userLocation.lat, userLocation.lng] : [-1.9403, 29.8739],
      userLocation ? 8 : 5
    );
    mapInstance.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    // Add user's location marker if available
    if (userLocation) {
      L.marker([userLocation.lat, userLocation.lng])
        .addTo(map)
        .bindPopup(
          `<div style="font-size:13px"><strong>Your Location</strong><br/>Latitude: ${userLocation.lat.toFixed(4)}<br/>Longitude: ${userLocation.lng.toFixed(4)}</div>`
        );
    }

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, [userLocation, locationLoading]);

  // Update pollution markers
  useEffect(() => {
    if (!mapInstance.current || !pollutionData) return;

    const map = mapInstance.current;

    // Clear existing markers
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        map.removeLayer(layer);
      }
    });

    // Filter pollution data
    const filteredData = pollutionData.filter((incident: any) => {
      const severityMatch = selectedSeverity === 'all' || incident.severity === selectedSeverity;
      const typeMatch = selectedType === 'all' || incident.type === selectedType;
      return severityMatch && typeMatch;
    });

    // Add pollution markers
    filteredData.forEach((incident: any) => {
      const marker = L.marker([incident.lat, incident.lng], { 
        icon: makePollutionIcon(incident.severity, incident.type) 
      });
      
      const popupContent = `
        <div style="font-size:13px; min-width:250px;">
          <div style="font-weight:bold; font-size:15px; margin-bottom:8px; color:#dc2626;">
            ${incident.title}
          </div>
          <div style="margin-bottom:4px;">
            <strong>Type:</strong> ${incident.type.charAt(0).toUpperCase() + incident.type.slice(1)} Pollution
          </div>
          <div style="margin-bottom:4px;">
            <strong>Severity:</strong> 
            <span style="color: ${
              incident.severity === 'Critical' ? '#dc2626' :
              incident.severity === 'High' ? '#ea580c' :
              incident.severity === 'Medium' ? '#f59e0b' :
              incident.severity === 'Low' ? '#84cc16' : '#22c55e'
            }; font-weight:bold;">
              ${incident.severity}
            </span>
          </div>
          <div style="margin-bottom:4px;">
            <strong>Status:</strong> ${incident.status}
          </div>
          <div style="margin-bottom:4px;">
            <strong>Location:</strong> ${incident.location}
          </div>
          <div style="margin-bottom:4px;">
            <strong>Affected Area:</strong> ${incident.affected_area}
          </div>
          <div style="margin-bottom:4px;">
            <strong>Description:</strong> ${incident.description}
          </div>
          <div style="margin-bottom:4px;">
            <strong>Reported by:</strong> ${incident.reported_by}
          </div>
          <div style="margin-bottom:4px;">
            <strong>Time:</strong> ${new Date(incident.created_at).toLocaleString()}
          </div>
          ${incident.measurements ? `
            <div style="margin-top:8px; padding-top:8px; border-top:1px solid #eee;">
              <strong>Measurements:</strong>
              <div style="font-size:12px;">
                ${Object.entries(incident.measurements).map(([key, value]) => 
                  `<div>${key}: ${value}</div>`
                ).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
      
      marker.bindPopup(popupContent);
      marker.addTo(map);

      // Add affected area circles if enabled
      if (showAffectedAreas && incident.affected_area) {
        const radius = incident.affected_area.includes('km') 
          ? parseFloat(incident.affected_area) * 1000
          : 1000; // Default 1km
        
        const circleColor = incident.severity === 'Critical' ? '#dc2626' :
                          incident.severity === 'High' ? '#ea580c' :
                          incident.severity === 'Medium' ? '#f59e0b' :
                          incident.severity === 'Low' ? '#84cc16' : '#22c55e';
        
        L.circle([incident.lat, incident.lng], {
          color: circleColor,
          fillColor: circleColor,
          fillOpacity: 0.1,
          radius: radius,
          weight: 2,
          dashArray: "5, 5"
        }).addTo(map);
      }
    });

  }, [pollutionData, selectedSeverity, selectedType, showAffectedAreas]);

  const severityColors = {
    'Critical': 'bg-red-600',
    'High': 'bg-orange-600',
    'Medium': 'bg-amber-600',
    'Low': 'bg-lime-600',
    'Minimal': 'bg-green-600'
  };

  return (
    <div className="relative">
      <div ref={mapRef} className="h-full w-full min-h-[500px] z-0" />
      
      {/* Map Header */}
      <div className="absolute top-4 left-4 right-4 bg-white/95 backdrop-blur rounded-lg shadow-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <h2 className="text-lg font-bold text-gray-900">Pollution Map</h2>
          </div>
          <div className="text-sm text-gray-600">
            {pollutionData?.length || 0} incidents detected
          </div>
        </div>
        
        <div className="text-sm text-gray-700 mb-3">
          Visual representation of pollution incidents and environmental hotspots
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          {/* Severity Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-600" />
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="px-3 py-1 border rounded text-sm"
            >
              <option value="all">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Type Filter */}
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-gray-600" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-1 border rounded text-sm"
            >
              <option value="all">All Types</option>
              <option value="air">Air Pollution</option>
              <option value="water">Water Pollution</option>
              <option value="soil">Soil Pollution</option>
              <option value="noise">Noise Pollution</option>
              <option value="chemical">Chemical</option>
            </select>
          </div>

          {/* Toggle Affected Areas */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAffectedAreas(!showAffectedAreas)}
              className="flex items-center gap-1 px-3 py-1 border rounded text-sm hover:bg-gray-50"
            >
              {showAffectedAreas ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              Affected Areas
            </button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur rounded-lg shadow-lg p-3">
        <div className="text-sm font-semibold mb-2">Severity Levels</div>
        <div className="space-y-1">
          {Object.entries(severityColors).map(([severity, color]) => (
            <div key={severity} className="flex items-center gap-2 text-xs">
              <div className={`w-3 h-3 rounded-full ${color}`}></div>
              <span>{severity}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Loading States */}
      {locationLoading && (
        <div className="absolute top-24 left-4 bg-white px-3 py-2 rounded shadow text-sm">
          <Activity className="w-4 h-4 inline mr-2 animate-spin" />
          Getting your location...
        </div>
      )}
      
      {pollutionLoading && (
        <div className="absolute top-24 right-4 bg-white px-3 py-2 rounded shadow text-sm">
          <Activity className="w-4 h-4 inline mr-2 animate-spin" />
          Loading pollution data...
        </div>
      )}

      {userLocation && !locationLoading && (
        <div className="absolute top-24 left-4 bg-white px-3 py-2 rounded shadow text-sm">
          <MapPin className="w-4 h-4 inline mr-2 text-blue-600" />
          Your location found
        </div>
      )}
    </div>
  );
};

export default PollutionMap;
