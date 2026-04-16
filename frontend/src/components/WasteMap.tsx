// WasteMap.tsx
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Loader2, Navigation, Trash, Recycle, Leaf, AlertTriangle, MapPin, Eye } from "lucide-react";

// CRITICAL: Fix Leaflet default icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Sample data - this ensures the map always has something to show
const DEFAULT_REPORTS = [
  {
    id: "1",
    title: "Illegal Dumping at Kimironko Market",
    description: "People dumping waste illegally behind the market",
    location: "Kimironko Market, Kigali",
    lat: -1.9512,
    lng: 30.1089,
    status: "Open",
    severity: "High",
    waste_type: "mixed",
    created_at: new Date().toISOString()
  },
  {
    id: "2",
    title: "Overflowing Bin in Downtown",
    description: "Public bin hasn't been emptied for a week",
    location: "Downtown Kigali",
    lat: -1.9536,
    lng: 30.0605,
    status: "Investigating",
    severity: "Medium",
    waste_type: "general",
    created_at: new Date().toISOString()
  },
  {
    id: "3",
    title: "Recycling Contamination",
    description: "Non-recyclable items found in recycling bin",
    location: "Kacyiru, Kigali",
    lat: -1.9472,
    lng: 30.0897,
    status: "Resolved",
    severity: "Low",
    waste_type: "recyclable",
    created_at: new Date().toISOString()
  },
  {
    id: "4",
    title: "Hazardous Waste Dumping",
    description: "Chemical waste dumped near residential area",
    location: "Gikondo, Kigali",
    lat: -1.9603,
    lng: 30.0700,
    status: "Open",
    severity: "Critical",
    waste_type: "hazardous",
    created_at: new Date().toISOString()
  }
];

const DEFAULT_BINS = [
  {
    id: "1",
    name: "Kimihurura Public Bin",
    type: "general",
    location: "Kimihurura, Kigali",
    lat: -1.9441,
    lng: 30.0619,
    status: "active",
    current_fill: 45,
    capacity: 1000
  },
  {
    id: "2",
    name: "Recycling Center - Kacyiru",
    type: "recycling",
    location: "Kacyiru, Kigali",
    lat: -1.9472,
    lng: 30.0897,
    status: "active",
    current_fill: 30,
    capacity: 2000
  },
  {
    id: "3",
    name: "Organic Waste Bin - Nyarutarama",
    type: "organic",
    location: "Nyarutarama, Kigali",
    lat: -1.9381,
    lng: 30.0780,
    status: "active",
    current_fill: 75,
    capacity: 800
  },
  {
    id: "4",
    name: "Hazardous Waste Collection Point",
    type: "hazardous",
    location: "Gikondo, Kigali",
    lat: -1.9603,
    lng: 30.0700,
    status: "active",
    current_fill: 20,
    capacity: 500
  }
];

const WasteMap = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapInitialized, setMapInitialized] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [showReports, setShowReports] = useState(true);
  const [showBins, setShowBins] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  // Get user's location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setIsLoading(false);
        },
        (error) => {
          console.log("Location denied, using default:", error.message);
          setIsLoading(false);
          setUserLocation({ lat: -1.9441, lng: 30.0619 });
        }
      );
    } else {
      setIsLoading(false);
      setUserLocation({ lat: -1.9441, lng: 30.0619 });
    }
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInitialized || isLoading) return;

    console.log("Initializing map...");
    
    // Default center (Kigali, Rwanda)
    const center: L.LatLngExpression = userLocation 
      ? [userLocation.lat, userLocation.lng] 
      : [-1.9441, 30.0619];
    
    // Create map
    const map = L.map(mapRef.current).setView(center, 13);
    
    // Add tile layer
    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: "abcd",
      maxZoom: 19,
      minZoom: 3
    }).addTo(map);
    
    setMapInitialized(true);
    
    // Store map instance for cleanup
    (window as any).currentMap = map;
    
    return () => {
      if ((window as any).currentMap) {
        (window as any).currentMap.remove();
        (window as any).currentMap = null;
      }
    };
  }, [userLocation, isLoading]);

  // Add markers when map is ready
  useEffect(() => {
    if (!mapInitialized) return;
    
    const map = (window as any).currentMap;
    if (!map) return;
    
    // Clear existing markers (keep tile layer and controls)
    map.eachLayer((layer: any) => {
      if (layer instanceof L.Marker || layer instanceof L.Circle || layer instanceof L.CircleMarker) {
        map.removeLayer(layer);
      }
    });
    
    // Add user location marker
    if (userLocation) {
      // Custom user marker
      const userIcon = L.divIcon({
        html: `<div style="
          background-color: #3B82F6;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        className: 'custom-marker'
      });
      
      L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: system-ui; font-size: 13px;">
            <strong>📍 Your Location</strong><br/>
            ${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}
          </div>
        `);
      
      // Add radius circle
      L.circle([userLocation.lat, userLocation.lng], {
        color: '#3B82F6',
        fillColor: '#3B82F6',
        fillOpacity: 0.05,
        radius: 5000,
        weight: 2,
        dashArray: '5, 10'
      }).addTo(map);
    }
    
    // Add waste reports
    if (showReports) {
      DEFAULT_REPORTS.forEach((report) => {
        const statusColor = report.status === 'Open' ? '#EF4444' : 
                          report.status === 'Investigating' ? '#F59E0B' :
                          report.status === 'Resolved' ? '#10B981' : '#6B7280';
        
        const reportIcon = L.divIcon({
          html: `<div style="
            background-color: ${statusColor};
            width: 28px;
            height: 28px;
            border-radius: 50%;
            border: 3px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
          ">⚠️</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          className: 'report-marker'
        });
        
        L.marker([report.lat, report.lng], { icon: reportIcon })
          .addTo(map)
          .bindPopup(`
            <div style="font-family: system-ui; font-size: 13px; min-width: 220px;">
              <strong>⚠️ ${report.title}</strong><br/>
              📍 ${report.location}<br/>
              📊 Status: <strong style="color: ${statusColor}">${report.status}</strong><br/>
              ⚠️ Severity: ${report.severity}<br/>
              🗑️ Type: ${report.waste_type}<br/>
              🕒 ${new Date(report.created_at).toLocaleDateString()}
            </div>
          `);
      });
    }
    
    // Add waste bins
    if (showBins) {
      DEFAULT_BINS.forEach((bin) => {
        let binColor = '#10B981';
        if (bin.type === 'recycling') binColor = '#3B82F6';
        if (bin.type === 'organic') binColor = '#8B5CF6';
        if (bin.type === 'hazardous') binColor = '#EF4444';
        
        if (bin.current_fill > 80) binColor = '#DC2626';
        else if (bin.current_fill > 60) binColor = '#F59E0B';
        
        const binIcon = L.divIcon({
          html: `<div style="
            background-color: ${binColor};
            width: 30px;
            height: 30px;
            border-radius: 50%;
            border: 3px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 7h16M10 11v6M14 11v6M5 7l1 13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-13"/>
            </svg>
          </div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          className: 'bin-marker'
        });
        
        L.marker([bin.lat, bin.lng], { icon: binIcon })
          .addTo(map)
          .bindPopup(`
            <div style="font-family: system-ui; font-size: 13px; min-width: 200px;">
              <strong>🗑️ ${bin.name}</strong><br/>
              📍 ${bin.location}<br/>
              📊 Type: <strong>${bin.type}</strong><br/>
              📈 Fill Level: ${bin.current_fill}%<br/>
              🏢 Capacity: ${bin.capacity} kg<br/>
              Status: ${bin.status}
            </div>
          `);
      });
    }
    
  }, [mapInitialized, userLocation, showReports, showBins]);

  const centerToUser = () => {
    if (userLocation && (window as any).currentMap) {
      (window as any).currentMap.setView([userLocation.lat, userLocation.lng], 14);
    }
  };

  if (isLoading) {
    return (
      <div className="h-[550px] flex items-center justify-center bg-gray-50 rounded-lg border">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[550px] w-full rounded-lg overflow-hidden border">
      {/* Map Container */}
      <div 
        ref={mapRef} 
        className="h-full w-full"
        style={{ backgroundColor: '#e5e5e5' }}
      />
      
      {/* Map Controls */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <Button
          size="sm"
          variant="secondary"
          className="shadow-md bg-white"
          onClick={() => setShowReports(!showReports)}
        >
          <AlertTriangle className="w-4 h-4 mr-1" />
          {showReports ? 'Hide' : 'Show'} Reports
        </Button>
        <Button
          size="sm"
          variant="secondary"
          className="shadow-md bg-white"
          onClick={() => setShowBins(!showBins)}
        >
          <Trash className="w-4 h-4 mr-1" />
          {showBins ? 'Hide' : 'Show'} Bins
        </Button>
        <Button
          size="sm"
          variant="secondary"
          className="shadow-md bg-white"
          onClick={centerToUser}
          disabled={!userLocation}
        >
          <Navigation className="w-4 h-4 mr-1" />
          My Location
        </Button>
      </div>
      
      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-sm rounded-lg shadow-md p-3 text-xs max-w-[200px]">
        <div className="font-semibold mb-2 text-sm">Legend</div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-red-500"></div>
            <span>Open Report</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-amber-500"></div>
            <span>Investigating</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-green-500"></div>
            <span>Resolved</span>
          </div>
          <div className="border-t my-1"></div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-green-600"></div>
            <span>General Bin</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-blue-600"></div>
            <span>Recycling</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-purple-600"></div>
            <span>Organic</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-red-600"></div>
            <span>Hazardous</span>
          </div>
          <div className="border-t my-1"></div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-blue-500"></div>
            <span>Your Location</span>
          </div>
        </div>
      </div>
      
      {/* Stats */}
      <div className="absolute top-4 left-4 z-10 bg-white/95 backdrop-blur-sm rounded-lg shadow-md px-3 py-2 text-xs">
        <div className="flex gap-4">
          <div><span className="font-semibold">{DEFAULT_REPORTS.length}</span> Reports</div>
          <div><span className="font-semibold">{DEFAULT_BINS.length}</span> Bins</div>
          {userLocation && <div>📍 Location active</div>}
        </div>
      </div>
    </div>
  );
};

export default WasteMap;