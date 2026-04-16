import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { 
  MapPin, 
  Navigation, 
  Globe, 
  Map, 
  Compass, 
  Satellite, 
  Layers, 
  ZoomIn, 
  ZoomOut, 
  Filter, 
  Search, 
  Activity, 
  TreePine, 
  Factory, 
  Droplets, 
  AlertTriangle, 
  Wind, 
  Thermometer, 
  Sun, 
  Cloud, 
  Eye, 
  Target, 
  Route, 
  Clock, 
  TrendingUp, 
  Users, 
  BarChart3,
  RefreshCw,
  Settings,
  Maximize2,
  Download,
  Share2,
  Info,
  CheckCircle,
  AlertCircle,
  XCircle,
  Loader2,
  Calendar
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";

const MapLocationFeatures = () => {
  const { user } = useAuth();
  const [selectedLayer, setSelectedLayer] = useState("environmental");
  const [selectedDataType, setSelectedDataType] = useState("all");
  const [mapCenter, setMapCenter] = useState({ lat: -1.9441, lng: 30.0619 }); // Kigali, Rwanda
  const [mapZoom, setMapZoom] = useState(12);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<any>(null);

  // Fetch environmental data for maps
  const { data: environmentalData, isLoading: envLoading } = useQuery({
    queryKey: ['environmental-map-data', selectedDataType],
    queryFn: async () => {
      try {
        const response = await api.get('/map/environmental-data', {
          params: {
            type: selectedDataType !== 'all' ? selectedDataType : undefined,
            lat: mapCenter.lat,
            lng: mapCenter.lng,
            radius: 10 // 10km radius
          }
        });
        return response.data;
      } catch (error) {
        // Fallback mock data
        return {
          features: [
            {
              id: 1,
              type: "waste_report",
              title: "Plastic Waste Accumulation",
              location: { lat: -1.9441, lng: 30.0619 },
              severity: "medium",
              status: "pending",
              description: "Large accumulation of plastic waste",
              created_at: new Date().toISOString()
            },
            {
              id: 2,
              type: "tree_planted",
              title: "Community Tree Planting",
              location: { lat: -1.9500, lng: 30.0700 },
              species: "Oak Tree",
              health_status: "healthy",
              planted_date: "2024-01-15",
              description: "Community tree planting initiative"
            },
            {
              id: 3,
              type: "pollution",
              title: "Air Pollution Hotspot",
              location: { lat: -1.9400, lng: 30.0500 },
              pollution_type: "air",
              severity: "high",
              status: "investigating",
              description: "Industrial air pollution detected"
            }
          ],
          statistics: {
            total_features: 156,
            waste_reports: 45,
            trees_planted: 89,
            pollution_reports: 22,
            air_quality_index: 75,
            water_quality_index: 82
          }
        };
      }
    }
  });

  // Fetch location-based content
  const { data: locationContent, isLoading: contentLoading } = useQuery({
    queryKey: ['location-content', mapCenter],
    queryFn: async () => {
      try {
        const response = await api.get('/map/location-content', {
          params: {
            lat: mapCenter.lat,
            lng: mapCenter.lng,
            radius: 5 // 5km radius
          }
        });
        return response.data;
      } catch (error) {
        // Fallback mock data
        return {
          nearby_activities: [
            {
              id: 1,
              type: "cleanup_event",
              title: "Beach Cleanup Drive",
              location: "Kigali Beach",
              distance: 2.3,
              date: "2024-04-05",
              participants: 45,
              description: "Join us for a community beach cleanup"
            },
            {
              id: 2,
              type: "tree_planting",
              title: "Urban Tree Planting",
              location: "City Park",
              distance: 1.8,
              date: "2024-04-08",
              participants: 28,
              description: "Help plant trees in the city park"
            }
          ],
          environmental_alerts: [
            {
              id: 1,
              type: "air_quality",
              severity: "moderate",
              message: "Moderate air quality detected in your area",
              area: "Kigali Central",
              timestamp: new Date().toISOString()
            }
          ],
          local_stats: {
            population_density: 1250,
            green_coverage: 23,
            pollution_level: "moderate",
            waste_management_score: 78
          }
        };
      }
    }
  });

  // Get user's current location
  const getCurrentLocation = () => {
    setIsLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const newLocation = { lat: latitude, lng: longitude };
          setUserLocation(newLocation);
          setMapCenter(newLocation);
          setIsLoading(false);
          toast({
            title: "Location Updated",
            description: "Map centered on your current location.",
          });
        },
        (error) => {
          setIsLoading(false);
          toast({
            title: "Location Error",
            description: "Failed to get your location. Please enable GPS.",
            variant: "destructive",
          });
        }
      );
    } else {
      setIsLoading(false);
      toast({
        title: "Location Not Supported",
        description: "Geolocation is not supported by your browser.",
        variant: "destructive",
      });
    }
  };

  // Handle map interactions
  const handleMapClick = (lat: number, lng: number) => {
    setMapCenter({ lat, lng });
    // In a real implementation, this would trigger API calls for that location
  };

  const handleZoomIn = () => {
    setMapZoom(prev => Math.min(prev + 1, 20));
  };

  const handleZoomOut = () => {
    setMapZoom(prev => Math.max(prev - 1, 1));
  };

  const getFeatureIcon = (type: string) => {
    switch (type) {
      case 'waste_report': return <Factory className="w-4 h-4" />;
      case 'tree_planted': return <TreePine className="w-4 h-4" />;
      case 'pollution': return <AlertTriangle className="w-4 h-4" />;
      case 'air_quality': return <Wind className="w-4 h-4" />;
      case 'water_quality': return <Droplets className="w-4 h-4" />;
      default: return <MapPin className="w-4 h-4" />;
    }
  };

  const getFeatureColor = (type: string, severity?: string) => {
    if (severity === 'high') return 'bg-red-500';
    if (severity === 'medium') return 'bg-amber-500';
    if (severity === 'low') return 'bg-green-500';
    
    switch (type) {
      case 'waste_report': return 'bg-blue-500';
      case 'tree_planted': return 'bg-green-500';
      case 'pollution': return 'bg-red-500';
      case 'air_quality': return 'bg-gray-500';
      case 'water_quality': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'moderate': return 'text-amber-600 bg-amber-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Map & Location Features</h2>
          <p className="text-muted-foreground">
            View environmental data, use GPS services, and access location-based content
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={getCurrentLocation}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Navigation className="w-4 h-4 mr-2" />
            )}
            My Location
          </Button>
          <Button variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Location Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Environmental Features</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{environmentalData?.statistics?.total_features || 0}</div>
            <p className="text-xs text-muted-foreground">In current view</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Air Quality Index</CardTitle>
            <Wind className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{environmentalData?.statistics?.air_quality_index || 0}</div>
            <p className="text-xs text-muted-foreground">Current AQI</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Water Quality</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{environmentalData?.statistics?.water_quality_index || 0}%</div>
            <p className="text-xs text-muted-foreground">Quality score</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Green Coverage</CardTitle>
            <TreePine className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{locationContent?.local_stats?.green_coverage || 0}%</div>
            <p className="text-xs text-muted-foreground">Local area</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="map" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="map">Environmental Map</TabsTrigger>
          <TabsTrigger value="gps">GPS Services</TabsTrigger>
          <TabsTrigger value="content">Location Content</TabsTrigger>
          <TabsTrigger value="analytics">Location Analytics</TabsTrigger>
        </TabsList>

        {/* Environmental Map Tab */}
        <TabsContent value="map" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Map className="w-5 h-5" />
                    Environmental Data Map
                  </CardTitle>
                  <CardDescription>
                    Interactive map showing environmental features and data points
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Select value={selectedLayer} onValueChange={setSelectedLayer}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Map Layer" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="environmental">Environmental</SelectItem>
                      <SelectItem value="satellite">Satellite</SelectItem>
                      <SelectItem value="terrain">Terrain</SelectItem>
                      <SelectItem value="street">Street</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={selectedDataType} onValueChange={setSelectedDataType}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Data Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Features</SelectItem>
                      <SelectItem value="waste">Waste Reports</SelectItem>
                      <SelectItem value="trees">Tree Planting</SelectItem>
                      <SelectItem value="pollution">Pollution</SelectItem>
                      <SelectItem value="air_quality">Air Quality</SelectItem>
                      <SelectItem value="water_quality">Water Quality</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Map Controls */}
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleZoomIn}>
                      <ZoomIn className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleZoomOut}>
                      <ZoomOut className="w-4 h-4" />
                    </Button>
                    <span className="text-sm font-medium">Zoom: {mapZoom}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span>
                      {mapCenter.lat.toFixed(4)}, {mapCenter.lng.toFixed(4)}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Layers className="w-4 h-4 mr-1" />
                      Layers
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-1" />
                      Export
                    </Button>
                  </div>
                </div>

                {/* Interactive Map */}
                <div className="aspect-[16/9] bg-gradient-to-br from-blue-50 to-green-50 rounded-lg relative overflow-hidden">
                  {/* Map Placeholder */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <Map className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">Interactive Environmental Map</h3>
                      <p className="text-muted-foreground mb-4">
                        Click on the map to explore environmental data in different areas
                      </p>
                      <div className="flex gap-2 justify-center">
                        <Button variant="outline" size="sm">
                          <Satellite className="w-4 h-4 mr-2" />
                          Satellite View
                        </Button>
                        <Button variant="outline" size="sm">
                          <Compass className="w-4 h-4 mr-2" />
                          Navigate
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Map Markers */}
                  {environmentalData?.features?.map((feature: any) => (
                    <div
                      key={feature.id}
                      className="absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2"
                      style={{
                        left: `${((feature.location.lng - mapCenter.lng + 0.1) / 0.2) * 100}%`,
                        top: `${((mapCenter.lat - feature.location.lat + 0.1) / 0.2) * 100}%`
                      }}
                      onClick={() => setSelectedFeature(feature)}
                    >
                      <div className={`p-2 rounded-full text-white ${getFeatureColor(feature.type, feature.severity)}`}>
                        {getFeatureIcon(feature.type)}
                      </div>
                    </div>
                  ))}

                  {/* User Location Marker */}
                  {userLocation && (
                    <div
                      className="absolute transform -translate-x-1/2 -translate-y-1/2"
                      style={{
                        left: `${50}%`,
                        top: `${50}%`
                      }}
                    >
                      <div className="p-2 rounded-full bg-blue-500 text-white animate-pulse">
                        <Navigation className="w-4 h-4" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Feature Details */}
                {selectedFeature && (
                  <Card className="border-blue-200 bg-blue-50">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className={`p-2 rounded-lg ${getFeatureColor(selectedFeature.type, selectedFeature.severity)} text-white`}>
                              {getFeatureIcon(selectedFeature.type)}
                            </div>
                            <div>
                              <h3 className="font-semibold">{selectedFeature.title}</h3>
                              <p className="text-sm text-muted-foreground">{selectedFeature.description}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline">
                              {selectedFeature.type.replace('_', ' ')}
                            </Badge>
                            {selectedFeature.severity && (
                              <Badge className={getSeverityColor(selectedFeature.severity)}>
                                {selectedFeature.severity}
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                            <MapPin className="w-4 h-4" />
                            <span>
                              {selectedFeature.location.lat.toFixed(4)}, {selectedFeature.location.lng.toFixed(4)}
                            </span>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setSelectedFeature(null)}>
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* GPS Services Tab */}
        <TabsContent value="gps" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* GPS Location Services */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Navigation className="w-5 h-5" />
                  GPS Location Services
                </CardTitle>
                <CardDescription>
                  Location-based services and GPS functionality
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Button 
                    className="w-full" 
                    onClick={getCurrentLocation}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Navigation className="w-4 h-4 mr-2" />
                    )}
                    Get Current Location
                  </Button>
                  
                  {userLocation && (
                    <div className="p-3 bg-green-50 rounded-lg">
                      <div className="flex items-center gap-2 text-green-800">
                        <CheckCircle className="w-4 h-4" />
                        <span className="font-medium">Location Acquired</span>
                      </div>
                      <div className="text-sm text-green-700 mt-1">
                        Lat: {userLocation.lat.toFixed(6)}, Lng: {userLocation.lng.toFixed(6)}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Button variant="outline" className="w-full">
                      <Route className="w-4 h-4 mr-2" />
                      Track Route
                    </Button>
                    <Button variant="outline" className="w-full">
                      <Target className="w-4 h-4 mr-2" />
                      Set Destination
                    </Button>
                    <Button variant="outline" className="w-full">
                      <Compass className="w-4 h-4 mr-2" />
                      Calibrate Compass
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Location History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Location History
                </CardTitle>
                <CardDescription>
                  Recent location tracking and activity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { time: "2 hours ago", location: "Kigali City Center", activity: "Environmental monitoring" },
                    { time: "5 hours ago", location: "Community Park", activity: "Tree planting activity" },
                    { time: "1 day ago", location: "Industrial Zone", activity: "Pollution assessment" },
                    { time: "2 days ago", location: "Riverside Area", activity: "Water quality testing" }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{item.location}</p>
                        <p className="text-sm text-muted-foreground">{item.activity}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">{item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* GPS Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                GPS Settings
              </CardTitle>
              <CardDescription>
                Configure location services and privacy settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Location Tracking</span>
                    <Button variant="outline" size="sm">Enabled</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">High Accuracy Mode</span>
                    <Button variant="outline" size="sm">Enabled</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Background Location</span>
                    <Button variant="outline" size="sm">Disabled</Button>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Location History</span>
                    <Button variant="outline" size="sm">7 Days</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Auto-sync</span>
                    <Button variant="outline" size="sm">Enabled</Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Privacy Mode</span>
                    <Button variant="outline" size="sm">Off</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Location Content Tab */}
        <TabsContent value="content" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Nearby Activities */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Nearby Activities
                </CardTitle>
                <CardDescription>
                  Environmental activities and events in your area
                </CardDescription>
              </CardHeader>
              <CardContent>
                {contentLoading ? (
                  <Skeleton className="h-32" />
                ) : (
                  <div className="space-y-3">
                    {locationContent?.nearby_activities?.map((activity: any) => (
                      <div key={activity.id} className="p-3 border rounded-lg">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="font-semibold">{activity.title}</h3>
                            <p className="text-sm text-muted-foreground">{activity.description}</p>
                            <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                              <MapPin className="w-4 h-4" />
                              <span>{activity.location}</span>
                              <span>•</span>
                              <span>{activity.distance} km away</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                              <Calendar className="w-4 h-4" />
                              <span>{new Date(activity.date).toLocaleDateString()}</span>
                              <span>•</span>
                              <Users className="w-4 h-4" />
                              <span>{activity.participants} participants</span>
                            </div>
                          </div>
                          <Button variant="outline" size="sm">
                            Join
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Environmental Alerts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Environmental Alerts
                </CardTitle>
                <CardDescription>
                  Local environmental warnings and notifications
                </CardDescription>
              </CardHeader>
              <CardContent>
                {contentLoading ? (
                  <Skeleton className="h-32" />
                ) : (
                  <div className="space-y-3">
                    {locationContent?.environmental_alerts?.map((alert: any) => (
                      <div key={alert.id} className={`p-3 border rounded-lg ${
                        alert.severity === 'moderate' ? 'border-amber-200 bg-amber-50' : 'border-red-200 bg-red-50'
                      }`}>
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-lg ${
                            alert.severity === 'moderate' ? 'bg-amber-100 text-amber-600' : 'bg-red-100 text-red-600'
                          }`}>
                            <AlertCircle className="w-4 h-4" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{alert.message}</p>
                            <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                              <MapPin className="w-4 h-4" />
                              <span>{alert.area}</span>
                              <span>•</span>
                              <Clock className="w-4 h-4" />
                              <span>{new Date(alert.timestamp).toLocaleTimeString()}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Local Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Local Environmental Statistics
              </CardTitle>
              <CardDescription>
                Environmental metrics for your current location
              </CardDescription>
            </CardHeader>
            <CardContent>
              {contentLoading ? (
                <Skeleton className="h-32" />
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {locationContent?.local_stats?.population_density || 0}
                    </div>
                    <p className="text-sm text-muted-foreground">Population/km²</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {locationContent?.local_stats?.green_coverage || 0}%
                    </div>
                    <p className="text-sm text-muted-foreground">Green Coverage</p>
                  </div>
                  <div className="text-center p-4 bg-amber-50 rounded-lg">
                    <div className="text-2xl font-bold text-amber-600 capitalize">
                      {locationContent?.local_stats?.pollution_level || 'Low'}
                    </div>
                    <p className="text-sm text-muted-foreground">Pollution Level</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {locationContent?.local_stats?.waste_management_score || 0}%
                    </div>
                    <p className="text-sm text-muted-foreground">Waste Management</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Location Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Environmental Trends */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Environmental Trends
                </CardTitle>
                <CardDescription>
                  Environmental changes over time in your area
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { metric: "Air Quality", current: 75, change: "+5%", trend: "up" },
                    { metric: "Water Quality", current: 82, change: "+2%", trend: "up" },
                    { metric: "Green Coverage", current: 23, change: "+3%", trend: "up" },
                    { metric: "Waste Reduction", current: 68, change: "-8%", trend: "down" }
                  ].map((item, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{item.metric}</span>
                        <span className="flex items-center gap-1">
                          {item.current}
                          <span className={`text-xs ${item.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                            {item.change}
                          </span>
                        </span>
                      </div>
                      <Progress value={item.current} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Activity Heatmap */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Activity Heatmap
                </CardTitle>
                <CardDescription>
                  Environmental activity patterns by time and location
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-1 text-xs">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, dayIndex) => (
                    <div key={day} className="text-center font-medium mb-2">{day}</div>
                  ))}
                  {Array.from({ length: 28 }).map((_, index) => {
                    const intensity = Math.random();
                    return (
                      <div
                        key={index}
                        className={`aspect-square rounded ${
                          intensity > 0.8 ? 'bg-green-500' :
                          intensity > 0.6 ? 'bg-green-400' :
                          intensity > 0.4 ? 'bg-green-300' :
                          intensity > 0.2 ? 'bg-green-200' :
                          'bg-gray-100'
                        }`}
                        title={`Activity level: ${Math.round(intensity * 100)}%`}
                      />
                    );
                  })}
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Less activity</span>
                  <div className="flex gap-1">
                    <div className="w-3 h-3 bg-gray-100 rounded"></div>
                    <div className="w-3 h-3 bg-green-200 rounded"></div>
                    <div className="w-3 h-3 bg-green-300 rounded"></div>
                    <div className="w-3 h-3 bg-green-400 rounded"></div>
                    <div className="w-3 h-3 bg-green-500 rounded"></div>
                  </div>
                  <span>More activity</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Location Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="w-5 h-5" />
                Location Insights
              </CardTitle>
              <CardDescription>
                AI-powered insights about your local environment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Wind className="w-5 h-5 text-blue-600" />
                    <h3 className="font-semibold">Air Quality</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Air quality in your area has improved by 15% this month due to reduced industrial activity.
                  </p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <TreePine className="w-5 h-5 text-green-600" />
                    <h3 className="font-semibold">Green Spaces</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Your neighborhood has above-average green coverage. Consider joining local conservation efforts.
                  </p>
                </div>
                <div className="p-4 bg-amber-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    <h3 className="font-semibold">Recommendations</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Best time for outdoor activities: 6-8 AM. Air quality peaks during these hours.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MapLocationFeatures;
