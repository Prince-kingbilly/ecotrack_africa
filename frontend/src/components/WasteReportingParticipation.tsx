import React, { useState } from "react";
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
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { 
  Factory, 
  MapPin, 
  Camera, 
  Navigation, 
  Upload, 
  Search, 
  Heart, 
  MessageSquare, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  Users, 
  Filter, 
  RefreshCw, 
  Eye, 
  Share2, 
  Star, 
  ThumbsUp, 
  Trash2, 
  Recycle, 
  Package, 
  Battery, 
  Smartphone, 
  Laptop, 
  Monitor, 
  Printer, 
  Car, 
  Home, 
  Building, 
  TreePine, 
  Droplets, 
  Zap, 
  Globe, 
  Target, 
  Activity, 
  BarChart3,
  Plus,
  X,
  Loader2,
  User,
  Edit
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";

const WasteReportingParticipation = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [searchLocation, setSearchLocation] = useState("");
  
  // Form state for new waste report
  const [reportData, setReportData] = useState({
    title: "",
    description: "",
    waste_type: "",
    quantity: "",
    location: "",
    gps_coordinates: "",
    photo: null as File | null,
    urgency_level: "medium"
  });
  
  // Comment state
  const [commentText, setCommentText] = useState("");

  // Fetch waste reports
  const { data: wasteReports, isLoading: reportsLoading } = useQuery({
    queryKey: ['waste-reports', filterStatus, filterType],
    queryFn: async () => {
      try {
        const response = await api.get('/reports', {
          params: {
            status: filterStatus !== 'all' ? filterStatus : undefined,
            type: filterType !== 'all' ? filterType : undefined,
            location: searchLocation || undefined
          }
        });
        return response.data || { data: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } };
      } catch (error) {
        // Fallback mock data if API fails
        return {
          data: [
            {
              id: 1,
              title: "Plastic waste near market",
              description: "Large accumulation of plastic bottles and bags",
              waste_type: "plastic",
              urgency_level: "medium",
              status: "pending",
              location: "Kigali Market",
              likes: 5,
              comments: 2,
              views: 15,
              created_at: new Date().toISOString(),
              user_id: 1
            }
          ],
          total: 1,
          resolved: 0
        };
      }
    }
  });

  // Fetch waste bins
  const { data: wasteBins, isLoading: binsLoading } = useQuery({
    queryKey: ['waste-bins'],
    queryFn: async () => {
      try {
        const response = await api.get('/reports/bins');
        return response.data || { bins: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } };
      } catch (error) {
        // Fallback mock data if API fails
        return {
          data: [
            {
              id: 1,
              name: "Central Recycling Bin",
              address: "Main Street, Kigali",
              type: "recycling",
              capacity: 45,
              distance: 0.5
            }
          ],
          total: 1
        };
      }
    }
  });

  // Fetch user's waste reports
  const { data: userReports, isLoading: userReportsLoading } = useQuery({
    queryKey: ['user-waste-reports'],
    queryFn: async () => {
      try {
        const response = await api.get('/user/waste-reports');
        return response.data || { data: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } };
      } catch (error) {
        // Fallback mock data if API fails
        return {
          data: [
            {
              id: 1,
              title: "My plastic waste report",
              description: "Report I submitted yesterday",
              waste_type: "plastic",
              status: "pending",
              location: "My neighborhood",
              likes: 3,
              comments: 1,
              views: 8,
              created_at: new Date().toISOString()
            }
          ],
          total: 1
        };
      }
    }
  });

  // Create waste report mutation
  const createReport = useMutation({
    mutationFn: async (data: any) => {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (key === 'photo' && data[key]) {
          formData.append(key, data[key]);
        } else if (data[key]) {
          formData.append(key, data[key]);
        }
      });
      return api.post('/reports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['waste-reports'] });
      queryClient.invalidateQueries({ queryKey: ['user-waste-reports'] });
      setReportDialogOpen(false);
      setReportData({
        title: "",
        description: "",
        waste_type: "",
        quantity: "",
        location: "",
        gps_coordinates: "",
        photo: null,
        urgency_level: "medium"
      });
      toast({
        title: "Report Submitted",
        description: "Your waste report has been submitted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit report. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Like report mutation
  const likeReport = useMutation({
    mutationFn: async (reportId: number) => {
      return api.post(`/reports/${reportId}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['waste-reports'] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to like report. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Comment on report mutation
  const commentOnReport = useMutation({
    mutationFn: async ({ reportId, comment }: { reportId: number; comment: string }) => {
      return api.post(`/reports/${reportId}/comments`, { content: comment });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['waste-reports'] });
      setCommentDialogOpen(false);
      setCommentText("");
      toast({
        title: "Comment Added",
        description: "Your comment has been added successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add comment. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Validate report mutation
  const validateReport = useMutation({
    mutationFn: async (reportId: number) => {
      return api.post(`/reports/${reportId}/validate`, { 
        validation_type: 'verified', 
        confidence: 85, 
        notes: 'User validation' 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['waste-reports'] });
      toast({
        title: "Report Validated",
        description: "Report has been validated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to validate report. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setReportData({ ...reportData, photo: file });
    }
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setReportData({
            ...reportData,
            gps_coordinates: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
          });
          toast({
            title: "Location Captured",
            description: "GPS coordinates have been captured successfully.",
          });
        },
        (error) => {
          toast({
            title: "Location Error",
            description: "Failed to get your location. Please enter manually.",
            variant: "destructive",
          });
        }
      );
    } else {
      toast({
        title: "Location Not Supported",
        description: "Geolocation is not supported by your browser.",
        variant: "destructive",
      });
    }
  };

  const handleSubmitReport = () => {
    if (!reportData.title || !reportData.description || !reportData.waste_type || !reportData.location) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    createReport.mutate(reportData);
  };

  const getWasteTypeIcon = (type: string) => {
    switch (type) {
      case 'plastic': return <Package className="w-4 h-4" />;
      case 'electronic': return <Smartphone className="w-4 h-4" />;
      case 'organic': return <Leaf className="w-4 h-4" />;
      case 'hazardous': return <AlertTriangle className="w-4 h-4" />;
      case 'metal': return <Battery className="w-4 h-4" />;
      case 'paper': return <Factory className="w-4 h-4" />;
      default: return <Trash2 className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 text-amber-800';
      case 'investigating': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-amber-100 text-amber-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Waste Reporting & Participation</h2>
          <p className="text-muted-foreground">
            Report waste, track status, find bins, and engage with community reports
          </p>
        </div>
        <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Report Waste
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Report Waste</DialogTitle>
              <DialogDescription>
                Report waste with photo and GPS location for proper disposal
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Waste Type *</Label>
                  <Select value={reportData.waste_type} onValueChange={(value) => setReportData({...reportData, waste_type: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select waste type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="plastic">Plastic</SelectItem>
                      <SelectItem value="electronic">Electronic</SelectItem>
                      <SelectItem value="organic">Organic</SelectItem>
                      <SelectItem value="hazardous">Hazardous</SelectItem>
                      <SelectItem value="metal">Metal</SelectItem>
                      <SelectItem value="paper">Paper</SelectItem>
                      <SelectItem value="glass">Glass</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Urgency Level</Label>
                  <Select value={reportData.urgency_level} onValueChange={(value) => setReportData({...reportData, urgency_level: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Title *</Label>
                <Input
                  placeholder="Brief description of waste"
                  value={reportData.title}
                  onChange={(e) => setReportData({...reportData, title: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label>Description *</Label>
                <Textarea
                  placeholder="Detailed description of the waste and surrounding area"
                  value={reportData.description}
                  onChange={(e) => setReportData({...reportData, description: e.target.value})}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Location *</Label>
                  <Input
                    placeholder="Address or landmark"
                    value={reportData.location}
                    onChange={(e) => setReportData({...reportData, location: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label>GPS Coordinates</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Latitude, Longitude"
                      value={reportData.gps_coordinates}
                      onChange={(e) => setReportData({...reportData, gps_coordinates: e.target.value})}
                    />
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={handleGetCurrentLocation}
                      title="Get current location"
                    >
                      <Navigation className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Quantity (Optional)</Label>
                <Input
                  placeholder="Estimated quantity or size"
                  value={reportData.quantity}
                  onChange={(e) => setReportData({...reportData, quantity: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label>Photo Evidence</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                    id="photo-upload"
                  />
                  <label htmlFor="photo-upload" className="cursor-pointer">
                    {reportData.photo ? (
                      <div className="space-y-2">
                        <div className="w-16 h-16 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">
                          <Camera className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-sm text-green-600">{reportData.photo.name}</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Camera className="w-8 h-8 text-gray-400 mx-auto" />
                        <p className="text-sm text-gray-500">Click to upload photo</p>
                        <p className="text-xs text-gray-400">PNG, JPG up to 10MB</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setReportDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmitReport} disabled={createReport.isPending}>
                {createReport.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Submit Report
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
            <Factory className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{wasteReports?.total || 0}</div>
            <p className="text-xs text-muted-foreground">Community reports</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Your Reports</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userReports?.total || 0}</div>
            <p className="text-xs text-muted-foreground">Your contributions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Waste Bins</CardTitle>
            <Trash2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{wasteBins?.total || 0}</div>
            <p className="text-xs text-muted-foreground">Nearby locations</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{wasteReports?.resolved || 0}</div>
            <p className="text-xs text-muted-foreground">Successfully cleaned</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="reports" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="reports">Waste Reports</TabsTrigger>
          <TabsTrigger value="map">Map View</TabsTrigger>
          <TabsTrigger value="bins">Waste Bins</TabsTrigger>
          <TabsTrigger value="my-reports">My Reports</TabsTrigger>
        </TabsList>

        {/* Waste Reports Tab */}
        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle>Community Waste Reports</CardTitle>
                  <CardDescription>
                    View and engage with waste reports from the community
                  </CardDescription>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="flex gap-2">
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="investigating">Investigating</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={filterType} onValueChange={setFilterType}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="plastic">Plastic</SelectItem>
                        <SelectItem value="electronic">Electronic</SelectItem>
                        <SelectItem value="organic">Organic</SelectItem>
                        <SelectItem value="hazardous">Hazardous</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Input
                    placeholder="Search location..."
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    className="w-[200px]"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {reportsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="p-4 border rounded-lg">
                      <Skeleton className="h-6 w-32 mb-2" />
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  ))}
                </div>
              ) : wasteReports?.data?.length === 0 ? (
                <div className="text-center py-8">
                  <Factory className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No waste reports found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {wasteReports?.data?.map((report: any) => (
                    <Card key={report.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <div className={`p-2 rounded-lg ${getWasteTypeIcon(report.waste_type) ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}>
                                {getWasteTypeIcon(report.waste_type)}
                              </div>
                              <div>
                                <h3 className="font-semibold">{report.title}</h3>
                                <p className="text-sm text-muted-foreground">{report.description}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2 mt-2">
                              <Badge className={getStatusColor(report.status)}>
                                {report.status}
                              </Badge>
                              <Badge className={getUrgencyColor(report.urgency_level)}>
                                {report.urgency_level}
                              </Badge>
                              <Badge variant="outline">
                                {report.waste_type}
                              </Badge>
                            </div>

                            <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                              <MapPin className="w-4 h-4" />
                              <span>{report.location}</span>
                              <span>•</span>
                              <Clock className="w-4 h-4" />
                              <span>{new Date(report.created_at).toLocaleDateString()}</span>
                            </div>

                            {report.photo_url && (
                              <div className="mt-2">
                                <img 
                                  src={report.photo_url} 
                                  alt="Waste report" 
                                  className="w-32 h-32 object-cover rounded-lg"
                                />
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2 text-sm">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => likeReport.mutate(report.id)}
                                disabled={likeReport.isPending}
                              >
                                <Heart className="w-4 h-4" />
                                {report.likes || 0}
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setSelectedReport(report);
                                  setCommentDialogOpen(true);
                                }}
                              >
                                <MessageSquare className="w-4 h-4" />
                                {report.comments || 0}
                              </Button>
                            </div>
                            
                            {user?.id !== report.user_id && report.status === 'pending' && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => validateReport.mutate(report.id)}
                                disabled={validateReport.isPending}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Validate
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

        {/* Map View Tab */}
        <TabsContent value="map" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Waste Reports Map
              </CardTitle>
              <CardDescription>
                View all waste reports and waste bins on an interactive map
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="aspect-[16/9] bg-gradient-to-br from-blue-50 to-green-50 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Interactive Map View</h3>
                  <p className="text-muted-foreground mb-4">
                    View waste reports and nearby disposal bins on the map
                  </p>
                  <Button variant="outline">
                    <Globe className="w-4 h-4 mr-2" />
                    Enable Map View
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Waste Bins Tab */}
        <TabsContent value="bins" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trash2 className="w-5 h-5" />
                Nearest Waste Bins
              </CardTitle>
              <CardDescription>
                Find the nearest waste disposal and recycling bins
              </CardDescription>
            </CardHeader>
            <CardContent>
              {binsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="p-4 border rounded-lg">
                      <Skeleton className="h-6 w-32 mb-2" />
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  ))}
                </div>
              ) : wasteBins?.data?.length === 0 ? (
                <div className="text-center py-8">
                  <Trash2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No waste bins found in your area</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {wasteBins?.data?.map((bin: any) => (
                    <Card key={bin.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${bin.type === 'recycling' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                              <Recycle className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="font-semibold">{bin.name}</h3>
                              <p className="text-sm text-muted-foreground">{bin.address}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline">{bin.type}</Badge>
                                <span className="text-xs text-muted-foreground">
                                  {bin.distance} km away
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <div className="text-right">
                              <div className="text-sm font-medium">{bin.capacity}% full</div>
                              <Progress value={bin.capacity} className="w-20 h-2" />
                            </div>
                            <Button variant="outline" size="sm">
                              <Navigation className="w-4 h-4 mr-1" />
                              Directions
                            </Button>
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

        {/* My Reports Tab */}
        <TabsContent value="my-reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                My Waste Reports
              </CardTitle>
              <CardDescription>
                Track the status of your waste reports and contributions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {userReportsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="p-4 border rounded-lg">
                      <Skeleton className="h-6 w-32 mb-2" />
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  ))}
                </div>
              ) : userReports?.data?.length === 0 ? (
                <div className="text-center py-8">
                  <Factory className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">You haven't submitted any waste reports yet</p>
                  <Button 
                    className="mt-4"
                    onClick={() => setReportDialogOpen(true)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Submit Your First Report
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {userReports?.data?.map((report: any) => (
                    <Card key={report.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <div className={`p-2 rounded-lg ${getWasteTypeIcon(report.waste_type) ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}>
                                {getWasteTypeIcon(report.waste_type)}
                              </div>
                              <div>
                                <h3 className="font-semibold">{report.title}</h3>
                                <p className="text-sm text-muted-foreground">{report.description}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2 mt-2">
                              <Badge className={getStatusColor(report.status)}>
                                {report.status}
                              </Badge>
                              <Badge variant="outline">
                                {report.waste_type}
                              </Badge>
                            </div>

                            <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                              <MapPin className="w-4 h-4" />
                              <span>{report.location}</span>
                              <span>•</span>
                              <Clock className="w-4 h-4" />
                              <span>{new Date(report.created_at).toLocaleDateString()}</span>
                            </div>

                            <div className="flex items-center gap-4 mt-3 text-sm">
                              <div className="flex items-center gap-1">
                                <Heart className="w-4 h-4" />
                                <span>{report.likes || 0} likes</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <MessageSquare className="w-4 h-4" />
                                <span>{report.comments || 0} comments</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Eye className="w-4 h-4" />
                                <span>{report.views || 0} views</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col gap-2">
                            <Button variant="outline" size="sm">
                              <Eye className="w-4 h-4 mr-1" />
                              View Details
                            </Button>
                            {report.status === 'pending' && (
                              <Button variant="outline" size="sm">
                                <Edit className="w-4 h-4 mr-1" />
                                Edit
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
      </Tabs>

      {/* Comment Dialog */}
      <Dialog open={commentDialogOpen} onOpenChange={setCommentDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Add Comment</DialogTitle>
            <DialogDescription>
              Share your thoughts about this waste report
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Your Comment</Label>
              <Textarea
                placeholder="Write your comment here..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCommentDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => selectedReport && commentOnReport.mutate({ 
                reportId: selectedReport.id, 
                comment: commentText 
              })}
              disabled={!commentText || commentOnReport.isPending}
            >
              {commentOnReport.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Post Comment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WasteReportingParticipation;
