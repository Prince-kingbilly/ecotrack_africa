import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Droplets, AlertTriangle, Cloud, Beaker, Radiation, Volume2, Mountain, 
  MapPin, Camera, Navigation, Search, Heart, MessageSquare, CheckCircle, 
  Clock, TrendingUp, Filter, RefreshCw, Eye, Share2, Plus, X, Loader2,
  Edit, Activity, BarChart3, Thermometer, Shield, Globe, User, Layers,
  ZoomIn, ZoomOut, Send, Reply, Trash2, ThumbsUp, AlertCircle, Info
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";

// Map imports
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Helper functions
const getPollutionIcon = (type: string) => {
  switch (type?.toLowerCase()) {
    case 'air': return <Cloud className="w-4 h-4" />;
    case 'water': return <Droplets className="w-4 h-4" />;
    case 'noise': return <Volume2 className="w-4 h-4" />;
    case 'soil': return <Mountain className="w-4 h-4" />;
    case 'chemical': return <Beaker className="w-4 h-4" />;
    case 'radiation': return <Radiation className="w-4 h-4" />;
    default: return <AlertTriangle className="w-4 h-4" />;
  }
};

const getPollutionColor = (type: string) => {
  switch (type?.toLowerCase()) {
    case 'air': return 'bg-gray-100 text-gray-700';
    case 'water': return 'bg-blue-100 text-blue-700';
    case 'noise': return 'bg-purple-100 text-purple-700';
    case 'soil': return 'bg-amber-100 text-amber-700';
    case 'chemical': return 'bg-red-100 text-red-700';
    default: return 'bg-gray-100 text-gray-700';
  }
};

const getSeverityColor = (severity: string) => {
  switch (severity?.toLowerCase()) {
    case 'low': return 'bg-green-100 text-green-800';
    case 'medium': return 'bg-amber-100 text-amber-800';
    case 'high': return 'bg-red-100 text-red-800';
    case 'critical': return 'bg-purple-100 text-purple-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'pending': return 'bg-amber-100 text-amber-800';
    case 'investigating': return 'bg-blue-100 text-blue-800';
    case 'resolved': return 'bg-green-100 text-green-800';
    case 'open': return 'bg-blue-100 text-blue-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const MapController = ({ center, zoom }: { center: [number, number]; zoom: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
};

const PollutionReporting = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [searchLocation, setSearchLocation] = useState("");
  const [commentText, setCommentText] = useState("");
  const [replyingTo, setReplyingTo] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [localLikes, setLocalLikes] = useState<Record<string, { liked: boolean; count: number }>>({});
  
  // Map state
  const [mapCenter, setMapCenter] = useState<[number, number]>([6.5244, 3.3792]);
  const [mapZoom, setMapZoom] = useState(12);
  const [selectedMapReport, setSelectedMapReport] = useState<any>(null);
  const [mapLayers, setMapLayers] = useState({ pollutionMarkers: true, affectedAreas: true });
  
  // Form state
  const [reportData, setReportData] = useState({
    title: "", description: "", pollution_type: "air", severity_level: "medium",
    location: "", gps_coordinates: "", affected_area: "", source_description: "",
    health_impacts: "", mitigation_suggestions: "", contact_info: "",
    photo: null as File | null, additional_photos: [] as File[]
  });

  // Fetch pollution reports
  const { data: pollutionReports, isLoading: reportsLoading, refetch: refetchReports } = useQuery({
    queryKey: ['pollution-reports', filterStatus, filterType, searchLocation],
    queryFn: async () => {
      try {
        const params: any = {};
        if (filterStatus !== 'all') params.status = filterStatus;
        if (filterType !== 'all') params.type = filterType;
        
        const response = await api.get('/reports/map', { params });
        const reports = response.data.reports || [];
        
        // Initialize local likes state
        const likesState: Record<string, { liked: boolean; count: number }> = {};
        reports.forEach((report: any) => {
          likesState[report._id || report.id] = {
            liked: false,
            count: report.likes || 0
          };
        });
        setLocalLikes(likesState);
        
        return { data: reports, stats: response.data.stats };
      } catch (error: any) {
        console.log('Using mock data:', error.message);
        const mockData = [
          {
            _id: "1",
            title: "Industrial Smoke Emission",
            description: "Excessive smoke coming from industrial area",
            type: "air",
            severity: "High",
            status: "investigating",
            location: "Industrial Zone, Lagos",
            coordinates: { lat: 6.5244, lng: 3.3792 },
            gps_coordinates: "6.5244, 3.3792",
            affected_area: "2km radius",
            likes: 12,
            comments: 5,
            views: 45,
            created_at: new Date().toISOString()
          },
          {
            _id: "2",
            title: "River Water Contamination",
            description: "Chemical waste dumped into the river",
            type: "water",
            severity: "Critical",
            status: "pending",
            location: "River Bank, Nairobi",
            coordinates: { lat: -1.2864, lng: 36.8172 },
            gps_coordinates: "-1.2864, 36.8172",
            affected_area: "5km stretch",
            likes: 8,
            comments: 3,
            views: 32,
            created_at: new Date().toISOString()
          }
        ];
        
        const likesState: Record<string, { liked: boolean; count: number }> = {};
        mockData.forEach((report) => {
          likesState[report._id] = { liked: false, count: report.likes };
        });
        setLocalLikes(likesState);
        
        return { data: mockData, stats: {} };
      }
    },
    staleTime: 30000,
  });

  // Like mutation with optimistic update
  const likeMutation = useMutation({
    mutationFn: async (reportId: string) => {
      const response = await api.post(`/reports/${reportId}/like`);
      return response.data;
    },
    onMutate: async (reportId) => {
      // Optimistic update
      setLocalLikes((prev) => {
        const current = prev[reportId] || { liked: false, count: 0 };
        return {
          ...prev,
          [reportId]: {
            liked: !current.liked,
            count: current.liked ? current.count - 1 : current.count + 1
          }
        };
      });
    },
    onSuccess: (data, reportId) => {
      // Update with server data
      setLocalLikes((prev) => ({
        ...prev,
        [reportId]: {
          liked: data.liked,
          count: data.likes_count
        }
      }));
      toast({ title: data.liked ? "Liked!" : "Unliked", duration: 1000 });
    },
    onError: (error: any, reportId) => {
      // Revert on error
      setLocalLikes((prev) => {
        const current = prev[reportId] || { liked: false, count: 0 };
        return {
          ...prev,
          [reportId]: {
            liked: !current.liked,
            count: current.liked ? current.count + 1 : current.count - 1
          }
        };
      });
      console.error('Like error:', error);
      toast({ 
        title: "Error", 
        description: error.response?.data?.error || "Failed to like report", 
        variant: "destructive" 
      });
    }
  });

  // Add comment mutation
  const addCommentMutation = useMutation({
    mutationFn: async ({ reportId, content, parentId }: { reportId: string; content: string; parentId?: string }) => {
      const response = await api.post(`/reports/${reportId}/comments`, { content, parent_id: parentId });
      return response.data;
    },
    onSuccess: () => {
      if (selectedReport) {
        fetchComments(selectedReport._id);
      }
      setCommentText("");
      setReplyingTo(null);
      toast({ title: "Comment added successfully" });
    },
    onError: (error: any) => {
      console.error('Comment error:', error);
      toast({ 
        title: "Error", 
        description: error.response?.data?.error || "Failed to add comment", 
        variant: "destructive" 
      });
    }
  });

  // Fetch comments
  const fetchComments = async (reportId: string) => {
    setLoadingComments(true);
    try {
      const response = await api.get(`/reports/${reportId}/comments`);
      setComments(response.data.comments || response.data || []);
    } catch (error) {
      console.error("Error fetching comments:", error);
      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleLike = (reportId: string) => {
    if (!user) {
      toast({ title: "Please login to like reports", variant: "destructive" });
      return;
    }
    likeMutation.mutate(reportId);
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    if (!user) {
      toast({ title: "Please login to comment", variant: "destructive" });
      return;
    }
    if (!selectedReport) return;
    
    addCommentMutation.mutate({
      reportId: selectedReport._id,
      content: commentText,
      parentId: replyingTo?._id
    });
  };

  const handleViewDetails = async (report: any) => {
    setSelectedReport(report);
    setDetailModalOpen(true);
    await fetchComments(report._id);
  };

  const getReportCoordinates = (report: any): [number, number] | null => {
    if (report.gps_coordinates) {
      const parts = report.gps_coordinates.split(',').map((p: string) => parseFloat(p.trim()));
      if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        return [parts[0], parts[1]];
      }
    }
    if (report.coordinates) {
      return [report.coordinates.lat, report.coordinates.lng];
    }
    if (report.latitude && report.longitude) {
      return [report.latitude, report.longitude];
    }
    return null;
  };

  const flyToLocation = (coordinates: [number, number]) => {
    setMapCenter(coordinates);
    setMapZoom(15);
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setMapCenter([position.coords.latitude, position.coords.longitude]);
          setMapZoom(15);
          toast({ title: "Location Updated", description: "Map centered on your location" });
        },
        () => toast({ title: "Location Error", description: "Failed to get your location", variant: "destructive" })
      );
    }
  };

  const handleSubmitReport = async () => {
    if (!reportData.title || !reportData.description || !reportData.pollution_type || !reportData.location) {
      toast({ title: "Missing Information", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }

    try {
      const submitData: any = {
        type: reportData.pollution_type,
        title: reportData.title,
        description: reportData.description,
        location: reportData.location,
        severity: reportData.severity_level.charAt(0).toUpperCase() + reportData.severity_level.slice(1),
        affected_area: reportData.affected_area,
        source_description: reportData.source_description,
        health_impacts: reportData.health_impacts,
        mitigation_suggestions: reportData.mitigation_suggestions,
        contact_info: reportData.contact_info
      };

      if (reportData.gps_coordinates) {
        const parts = reportData.gps_coordinates.split(',').map(p => parseFloat(p.trim()));
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
          submitData.coordinates = { latitude: parts[0], longitude: parts[1] };
        }
      }

      await api.post('/reports', submitData);
      
      toast({ title: "Report Submitted", description: "Your report has been submitted for review" });
      setReportDialogOpen(false);
      refetchReports();
      
      setReportData({
        title: "", description: "", pollution_type: "air", severity_level: "medium",
        location: "", gps_coordinates: "", affected_area: "", source_description: "",
        health_impacts: "", mitigation_suggestions: "", contact_info: "",
        photo: null, additional_photos: []
      });
    } catch (error: any) {
      console.error('Submit error:', error);
      toast({ title: "Error", description: error.response?.data?.error || "Failed to submit report", variant: "destructive" });
    }
  };

  const getLikeCount = (reportId: string) => {
    return localLikes[reportId]?.count || 0;
  };

  const isLiked = (reportId: string) => {
    return localLikes[reportId]?.liked || false;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Pollution Reporting</h2>
          <p className="text-sm sm:text-base text-muted-foreground">Report pollution incidents, track status, and view environmental impact maps</p>
        </div>
        <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="w-4 h-4" />Report Pollution</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto mx-4">
            <DialogHeader>
              <DialogTitle>Report Pollution Incident</DialogTitle>
              <DialogDescription>Document pollution incidents and help protect our environment</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Pollution Type *</Label>
                  <Select value={reportData.pollution_type} onValueChange={(v) => setReportData({...reportData, pollution_type: v})}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="air">Air Pollution</SelectItem>
                      <SelectItem value="water">Water Pollution</SelectItem>
                      <SelectItem value="noise">Noise Pollution</SelectItem>
                      <SelectItem value="soil">Soil Pollution</SelectItem>
                      <SelectItem value="chemical">Chemical Pollution</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Severity Level</Label>
                  <Select value={reportData.severity_level} onValueChange={(v) => setReportData({...reportData, severity_level: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input placeholder="Report title" value={reportData.title} onChange={(e) => setReportData({...reportData, title: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Description *</Label>
                <Textarea placeholder="Detailed description" value={reportData.description} onChange={(e) => setReportData({...reportData, description: e.target.value})} rows={4} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Location *</Label>
                  <Input placeholder="Location name" value={reportData.location} onChange={(e) => setReportData({...reportData, location: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>GPS Coordinates</Label>
                  <div className="flex gap-2">
                    <Input placeholder="Lat, Lng" value={reportData.gps_coordinates} onChange={(e) => setReportData({...reportData, gps_coordinates: e.target.value})} />
                    <Button variant="outline" size="icon" onClick={handleGetCurrentLocation}><Navigation className="w-4 h-4" /></Button>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Affected Area</Label>
                <Input placeholder="e.g., 2km radius" value={reportData.affected_area} onChange={(e) => setReportData({...reportData, affected_area: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Source Description</Label>
                <Textarea placeholder="Describe the pollution source" value={reportData.source_description} onChange={(e) => setReportData({...reportData, source_description: e.target.value})} rows={2} />
              </div>
              <div className="space-y-2">
                <Label>Health Impacts</Label>
                <Textarea placeholder="Observed health impacts" value={reportData.health_impacts} onChange={(e) => setReportData({...reportData, health_impacts: e.target.value})} rows={2} />
              </div>
              <div className="space-y-2">
                <Label>Mitigation Suggestions</Label>
                <Textarea placeholder="Suggested solutions" value={reportData.mitigation_suggestions} onChange={(e) => setReportData({...reportData, mitigation_suggestions: e.target.value})} rows={2} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setReportDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSubmitReport}>Submit Report</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Total Reports</CardTitle><AlertTriangle className="h-4 w-4" /></CardHeader><CardContent><div className="text-2xl font-bold">{pollutionReports?.data?.length || 0}</div></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Active</CardTitle><Activity className="h-4 w-4" /></CardHeader><CardContent><div className="text-2xl font-bold">{pollutionReports?.data?.filter((r: any) => r.status !== 'resolved').length || 0}</div></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Resolved</CardTitle><CheckCircle className="h-4 w-4" /></CardHeader><CardContent><div className="text-2xl font-bold">{pollutionReports?.data?.filter((r: any) => r.status === 'resolved').length || 0}</div></CardContent></Card>
      </div>

      <Tabs defaultValue="reports" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="map">Map View</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 lg:flex-row lg:justify-between lg:items-start">
                <div className="space-y-1">
                  <CardTitle className="text-lg">Community Reports</CardTitle>
                  <CardDescription className="text-sm">Track pollution incidents reported by the community</CardDescription>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-full sm:w-[130px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="investigating">Investigating</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-full sm:w-[130px]">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="air">Air</SelectItem>
                      <SelectItem value="water">Water</SelectItem>
                      <SelectItem value="noise">Noise</SelectItem>
                      <SelectItem value="soil">Soil</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input 
                    placeholder="Search location..." 
                    value={searchLocation} 
                    onChange={(e) => setSearchLocation(e.target.value)} 
                    className="w-full sm:w-[180px]" 
                  />
                  <Button variant="outline" size="icon" onClick={() => refetchReports()}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {reportsLoading ? (
                <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => (<div key={i} className="p-4 border rounded-lg"><Skeleton className="h-6 w-32 mb-2" /><Skeleton className="h-4 w-full" /></div>))}</div>
              ) : pollutionReports?.data?.length === 0 ? (
                <div className="text-center py-8"><AlertTriangle className="w-12 h-12 mx-auto mb-4" /><p>No reports found</p></div>
              ) : (
                <div className="space-y-4">
                  {pollutionReports?.data?.map((report: any) => (
                    <Card key={report._id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start gap-3 mb-3">
                              <div className={`p-2 rounded-lg ${getPollutionColor(report.type)} flex-shrink-0`}>
                                {getPollutionIcon(report.type)}
                              </div>
                              <div className="min-w-0 flex-1">
                                <h3 className="font-semibold text-base sm:text-lg mb-1 truncate">{report.title}</h3>
                                <p className="text-sm text-muted-foreground line-clamp-2">{report.description?.substring(0, 100)}...</p>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2 mb-2">
                              <Badge className={getStatusColor(report.status)}>{report.status}</Badge>
                              <Badge className={getSeverityColor(report.severity)}>{report.severity}</Badge>
                              <Badge variant="outline">{report.type}</Badge>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <MapPin className="w-4 h-4 flex-shrink-0" />
                              <span className="truncate">{report.location}</span>
                              {report.affected_area && (
                                <>
                                  <span className="hidden sm:inline">·</span>
                                  <span className="truncate">{report.affected_area}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-row sm:flex-col gap-2 flex-shrink-0">
                            <div className="flex gap-2">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => handleLike(report._id)}
                                disabled={likeMutation.isPending}
                              >
                                <Heart className={`w-4 h-4 ${isLiked(report._id) ? 'fill-red-500 text-red-500' : ''}`} />
                                {getLikeCount(report._id)}
                              </Button>
                              <Button variant="ghost" size="sm"><MessageSquare className="w-4 h-4" />{report.comments || 0}</Button>
                            </div>
                            <Button variant="outline" size="sm" onClick={() => handleViewDetails(report)}><Eye className="w-4 h-4 mr-1" />Details</Button>
                            {getReportCoordinates(report) && (
                              <Button variant="outline" size="sm" onClick={() => { const coords = getReportCoordinates(report); if (coords) flyToLocation(coords); }}>
                                <MapPin className="w-4 h-4 mr-1" />View on Map
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Map Tab - Keep existing map code */}
        <TabsContent value="map" className="space-y-4">
          {/* Map content remains the same */}
          <Card>
            <CardHeader>
              <div className="flex flex-wrap gap-4 justify-between">
                <div><CardTitle className="flex items-center gap-2"><MapPin className="w-5 h-5" />Pollution Map</CardTitle><CardDescription>Interactive map of pollution incidents</CardDescription></div>
                <div className="flex flex-wrap gap-2">
                  <Button 
                    variant={mapLayers.pollutionMarkers ? "default" : "outline"} 
                    size="sm" 
                    onClick={() => setMapLayers({ ...mapLayers, pollutionMarkers: !mapLayers.pollutionMarkers })}
                    className="flex-1 sm:flex-none"
                  >
                    <MapPin className="w-4 h-4 mr-2" />Markers
                  </Button>
                  <Button 
                    variant={mapLayers.affectedAreas ? "default" : "outline"} 
                    size="sm" 
                    onClick={() => setMapLayers({ ...mapLayers, affectedAreas: !mapLayers.affectedAreas })}
                    className="flex-1 sm:flex-none"
                  >
                    <Layers className="w-4 h-4 mr-2" />Areas
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={refetchReports}
                    className="flex-1 sm:flex-none"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />Refresh
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {reportsLoading ? <Skeleton className="h-[400px] w-full" /> : (
                <div className="relative">
                  <MapContainer center={mapCenter} zoom={mapZoom} style={{ height: "400px", width: "100%", borderRadius: "0.5rem" }} zoomControl={false}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
                    <ZoomControl position="bottomright" />
                    <MapController center={mapCenter} zoom={mapZoom} />
                    
                    {mapLayers.pollutionMarkers && pollutionReports?.data?.map((report: any) => {
                      const coords = getReportCoordinates(report);
                      if (!coords) return null;
                      return (
                        <Marker key={report._id} position={coords} eventHandlers={{ click: () => setSelectedMapReport(report) }}>
                          <Popup>
                            <div className="max-w-[280px]">
                              <div className="flex items-center gap-2 mb-2">
                                <div className={`p-1 rounded ${getPollutionColor(report.type)}`}>{getPollutionIcon(report.type)}</div>
                                <h3 className="font-semibold text-sm">{report.title}</h3>
                              </div>
                              <p className="text-xs text-gray-600 mb-2">{report.description?.substring(0, 100)}</p>
                              <div className="flex gap-1 mb-2">
                                <Badge className={getStatusColor(report.status)}>{report.status}</Badge>
                                <Badge className={getSeverityColor(report.severity)}>{report.severity}</Badge>
                              </div>
                              <Button size="sm" className="w-full" onClick={() => handleViewDetails(report)}>View Details</Button>
                            </div>
                          </Popup>
                        </Marker>
                      );
                    })}
                    
                    {mapLayers.affectedAreas && pollutionReports?.data?.map((report: any) => {
                      const coords = getReportCoordinates(report);
                      if (!coords || !report.affected_area) return null;
                      let radius = 1000;
                      const match = report.affected_area.match(/(\d+)/);
                      if (match) {
                        radius = parseInt(match[1]) * (report.affected_area.includes('km') ? 1000 : 1);
                      }
                      return <Circle key={`area-${report._id}`} center={coords} radius={radius} pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.1, weight: 1 }} />;
                    })}
                  </MapContainer>
                  
                  <div className="absolute top-4 right-4 z-[1000] flex gap-2">
                    <Button size="sm" variant="secondary" className="shadow-md" onClick={() => setMapZoom(mapZoom + 1)}><ZoomIn className="w-4 h-4" /></Button>
                    <Button size="sm" variant="secondary" className="shadow-md" onClick={() => setMapZoom(mapZoom - 1)}><ZoomOut className="w-4 h-4" /></Button>
                    <Button size="sm" variant="secondary" className="shadow-md" onClick={handleGetCurrentLocation}><Navigation className="w-4 h-4" /></Button>
                  </div>
                  
                  {selectedMapReport && (
                    <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:bottom-auto md:top-4 md:w-80 z-[1000]">
                      <Card className="shadow-xl">
                        <CardHeader className="pb-2">
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-2">
                              <div className={`p-2 rounded-lg ${getPollutionColor(selectedMapReport.type)}`}>{getPollutionIcon(selectedMapReport.type)}</div>
                              <CardTitle className="text-sm">{selectedMapReport.title}</CardTitle>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => setSelectedMapReport(null)}><X className="w-4 h-4" /></Button>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-xs text-muted-foreground mb-2">{selectedMapReport.description}</p>
                          <div className="flex gap-1 mb-2">
                            <Badge className={getStatusColor(selectedMapReport.status)}>{selectedMapReport.status}</Badge>
                            <Badge className={getSeverityColor(selectedMapReport.severity)}>{selectedMapReport.severity}</Badge>
                          </div>
                          <div className="flex items-center gap-1 text-xs mb-2"><MapPin className="w-3 h-3" /><span>{selectedMapReport.location}</span></div>
                          <Button size="sm" className="w-full" onClick={() => handleViewDetails(selectedMapReport)}>Full Details</Button>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              )}
              
              <div className="mt-4 p-3 bg-gray-50 rounded-lg text-xs">
                <h4 className="font-semibold mb-2">Legend</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-gray-500"></div><span>Air</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500"></div><span>Water</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-purple-500"></div><span>Noise</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-amber-500"></div><span>Soil</span></div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full border-2 border-red-500 bg-transparent"></div><span>Affected Area</span></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card><CardHeader><CardTitle>Pollution Types</CardTitle></CardHeader><CardContent><div className="space-y-3">
              {['air', 'water', 'noise', 'soil'].map(type => {
                const count = pollutionReports?.data?.filter((r: any) => r.type === type).length || 0;
                const colors: Record<string, string> = { air: 'bg-gray-500', water: 'bg-blue-500', noise: 'bg-purple-500', soil: 'bg-amber-500' };
                return (
                  <div key={type} className="flex justify-between items-center">
                    <span className="capitalize">{type}</span>
                    <span className="font-bold">{count}</span>
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div className={`h-2 rounded-full ${colors[type]}`} style={{ width: `${(count / (pollutionReports?.data?.length || 1)) * 100}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div></CardContent></Card>
            <Card><CardHeader><CardTitle>Severity Levels</CardTitle></CardHeader><CardContent><div className="space-y-3">
              {['critical', 'high', 'medium', 'low'].map(level => {
                const count = pollutionReports?.data?.filter((r: any) => r.severity?.toLowerCase() === level).length || 0;
                const colors: Record<string, string> = { critical: 'bg-purple-500', high: 'bg-red-500', medium: 'bg-amber-500', low: 'bg-green-500' };
                return (
                  <div key={level} className="flex justify-between items-center">
                    <span className="capitalize">{level}</span>
                    <span className="font-bold">{count}</span>
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div className={`h-2 rounded-full ${colors[level]}`} style={{ width: `${(count / (pollutionReports?.data?.length || 1)) * 100}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div></CardContent></Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Detail Modal */}
      <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedReport && (
            <>
              <DialogHeader>
                <div className="flex items-start gap-3">
                  <div className={`p-3 rounded-xl ${getPollutionColor(selectedReport.type)}`}>
                    {getPollutionIcon(selectedReport.type)}
                  </div>
                  <div>
                    <DialogTitle className="text-xl">{selectedReport.title}</DialogTitle>
                    <div className="flex gap-2 mt-1">
                      <Badge className={getStatusColor(selectedReport.status)}>{selectedReport.status}</Badge>
                      <Badge className={getSeverityColor(selectedReport.severity)}>{selectedReport.severity}</Badge>
                      <span className="text-xs text-muted-foreground">{new Date(selectedReport.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </DialogHeader>
              
              <div className="grid md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                  <div><h4 className="font-semibold mb-2">Description</h4><p className="text-muted-foreground">{selectedReport.description}</p></div>
                  {selectedReport.source_description && <div><h4 className="font-semibold mb-2">Source</h4><p>{selectedReport.source_description}</p></div>}
                  {selectedReport.health_impacts && <div className="bg-red-50 p-3 rounded-lg"><h4 className="font-semibold mb-1 flex items-center gap-2"><AlertCircle className="w-4 h-4" />Health Impacts</h4><p className="text-sm">{selectedReport.health_impacts}</p></div>}
                  {selectedReport.mitigation_suggestions && <div className="bg-green-50 p-3 rounded-lg"><h4 className="font-semibold mb-1">Mitigation</h4><p className="text-sm">{selectedReport.mitigation_suggestions}</p></div>}
                  <div className="bg-gray-50 p-3 rounded-lg"><h4 className="font-semibold mb-1 flex items-center gap-2"><MapPin className="w-4 h-4" />Location</h4><p>{selectedReport.location}</p>{selectedReport.affected_area && <p className="text-xs text-muted-foreground mt-1">Affected: {selectedReport.affected_area}</p>}</div>
                </div>
                
                <div className="space-y-4">
                  <Card><CardContent className="p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Heart className={`w-5 h-5 ${isLiked(selectedReport._id) ? 'fill-red-500 text-red-500' : ''}`} />
                        <span>{getLikeCount(selectedReport._id)} Likes</span>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => handleLike(selectedReport._id)} disabled={likeMutation.isPending}>
                        {isLiked(selectedReport._id) ? "Liked" : "Like"}
                      </Button>
                    </div>
                    <div className="flex justify-between items-center"><div className="flex items-center gap-2"><MessageSquare className="w-5 h-5" /><span>{comments.length} Comments</span></div></div>
                    <div className="flex justify-between items-center"><div className="flex items-center gap-2"><Eye className="w-5 h-5" /><span>{selectedReport.views || 0} Views</span></div></div>
                  </CardContent></Card>
                  
                  <Card><CardHeader className="pb-2"><CardTitle className="text-base">Comments</CardTitle></CardHeader><CardContent className="space-y-3">
                    <div className="flex gap-2"><Input placeholder="Write a comment..." value={commentText} onChange={(e) => setCommentText(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleAddComment()} /><Button size="icon" onClick={handleAddComment} disabled={addCommentMutation.isPending}><Send className="w-4 h-4" /></Button></div>
                    {replyingTo && <div className="text-sm bg-gray-50 p-2 rounded flex justify-between"><span>Replying to @{replyingTo.user?.display_name}</span><Button variant="ghost" size="sm" onClick={() => setReplyingTo(null)}><X className="w-3 h-3" /></Button></div>}
                    {loadingComments ? <Skeleton className="h-20" /> : comments.length === 0 ? <p className="text-center text-muted-foreground py-4">No comments yet</p> : (
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {comments.map((comment: any) => (
                          <div key={comment._id} className="border-b pb-3">
                            <div className="flex gap-2">
                              <Avatar className="w-6 h-6"><AvatarFallback>{comment.user?.display_name?.[0] || 'U'}</AvatarFallback></Avatar>
                              <div className="flex-1"><div className="flex items-center gap-2"><span className="font-semibold text-sm">{comment.user?.display_name || 'Anonymous'}</span><span className="text-xs text-muted-foreground">{new Date(comment.created_at).toLocaleDateString()}</span></div><p className="text-sm mt-1">{comment.content}</p>
                              <div className="flex gap-3 mt-1"><Button variant="ghost" size="sm" className="h-6 px-2 text-xs"><ThumbsUp className="w-3 h-3 mr-1" />{comment.like_count || 0}</Button><Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={() => setReplyingTo(comment)}><Reply className="w-3 h-3 mr-1" />Reply</Button></div>
                              {comment.replies?.length > 0 && <div className="ml-6 mt-2 space-y-2">{comment.replies.map((reply: any) => (<div key={reply._id} className="bg-gray-50 p-2 rounded"><div className="flex items-center gap-2"><span className="font-semibold text-xs">{reply.user?.display_name}</span><span className="text-xs text-muted-foreground">{new Date(reply.created_at).toLocaleDateString()}</span></div><p className="text-xs mt-1">{reply.content}</p></div>))}</div>}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent></Card>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PollutionReporting;