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
  TreePine, 
  MapPin, 
  Camera, 
  Calendar, 
  Upload, 
  Search, 
  Heart, 
  MessageSquare, 
  CheckCircle, 
  Clock, 
  TrendingUp, 
  Users, 
  Filter, 
  RefreshCw, 
  Eye, 
  Share2, 
  Star, 
  ThumbsUp, 
  Award, 
  Target, 
  Activity, 
  BarChart3,
  Plus,
  X,
  Loader2,
  Edit,
  Bell,
  Trophy,
  Zap,
  Sprout,
  Leaf,
  Sun,
  Droplets,
  Wind,
  Mountain,
  Globe,
  Flag,
  Crown,
  Medal,
  Gem,
  User,
  Group,
  Timer,
  AlertCircle,
  CheckCircle2,
  Circle,
  Settings
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";

const TreePlantingActivities = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [recordDialogOpen, setRecordDialogOpen] = useState(false);
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
  const [selectedTree, setSelectedTree] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterSpecies, setFilterSpecies] = useState("all");
  const [searchLocation, setSearchLocation] = useState("");
  
  // Form state for new tree record
  const [treeData, setTreeData] = useState({
    species: "",
    location: "",
    gps_coordinates: "",
    planting_date: "",
    quantity: 1,
    height: "",
    health_status: "healthy",
    notes: "",
    photo: null as File | null,
    group_id: ""
  });
  
  // Update form state
  const [updateData, setUpdateData] = useState({
    height: "",
    health_status: "healthy",
    growth_stage: "",
    notes: "",
    photo: null as File | null,
    last_watered: "",
    fertilized: false,
    pest_treatment: ""
  });

  // Fetch user's trees
  const { data: userTrees, isLoading: treesLoading } = useQuery({
    queryKey: ['user-trees', filterStatus, filterSpecies],
    queryFn: async () => {
      try {
        const response = await api.get('/user/trees', {
          params: {
            status: filterStatus !== 'all' ? filterStatus : undefined,
            species: filterSpecies !== 'all' ? filterSpecies : undefined,
            location: searchLocation || undefined
          }
        });
        return response.data;
      } catch (error) {
        // Fallback mock data
        return {
          data: [
            {
              id: 1,
              species: "Oak Tree",
              location: "Community Garden",
              gps_coordinates: "-1.9441, 30.0619",
              planting_date: "2024-01-15",
              quantity: 3,
              height: "2.5m",
              health_status: "healthy",
              growth_stage: "young",
              notes: "Growing well, good sunlight exposure",
              photo_url: null,
              last_watered: "2024-03-30",
              fertilized: true,
              created_at: new Date().toISOString()
            }
          ],
          total: 1,
          healthy: 1,
          needs_care: 0
        };
      }
    }
  });

  // Fetch tree statistics
  const { data: treeStats, isLoading: statsLoading } = useQuery({
    queryKey: ['tree-stats'],
    queryFn: async () => {
      try {
        const response = await api.get('/user/tree-stats');
        return response.data;
      } catch (error) {
        // Fallback mock data
        return {
          total_planted: 15,
          total_height: 45.5,
          co2_absorbed: 225.5,
          survival_rate: 92,
          current_streak: 7,
          monthly_planted: 3,
          rank: 12,
          impact_score: 850
        };
      }
    }
  });

  // Fetch groups and challenges
  const { data: groupsData, isLoading: groupsLoading } = useQuery({
    queryKey: ['tree-groups'],
    queryFn: async () => {
      try {
        const response = await api.get('/tree/groups');
        return response.data;
      } catch (error) {
        // Fallback mock data
        return {
          groups: [
            {
              id: 1,
              name: "Green Warriors",
              description: "Community tree planting group",
              member_count: 45,
              trees_planted: 1250,
              join_date: "2024-01-01",
              is_member: true
            }
          ],
          challenges: [
            {
              id: 1,
              title: "Spring Planting Challenge",
              description: "Plant 10 trees this spring",
              target: 10,
              current: 7,
              deadline: "2024-04-30",
              reward: "Green Guardian Badge",
              participants: 234
            }
          ]
        };
      }
    }
  });

  // Fetch leaderboard
  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery({
    queryKey: ['tree-leaderboard'],
    queryFn: async () => {
      try {
        const response = await api.get('/tree/leaderboard');
        return response.data;
      } catch (error) {
        // Fallback mock data
        return {
          global: [
            { rank: 1, name: "Sarah Green", trees: 156, score: 2340, country: "Kenya" },
            { rank: 2, name: "John Eco", trees: 142, score: 2130, country: "Rwanda" },
            { rank: 3, name: "Maria Nature", trees: 128, score: 1920, country: "Ghana" },
            { rank: 12, name: user?.display_name || "You", trees: 15, score: 850, country: "Your Country", is_user: true }
          ],
          local: [
            { rank: 1, name: "Local Champion", trees: 89, score: 1335, city: "Kigali" },
            { rank: 2, name: "Tree Lover", trees: 67, score: 1005, city: "Kigali" },
            { rank: 3, name: user?.display_name || "You", trees: 15, score: 850, city: "Kigali", is_user: true }
          ]
        };
      }
    }
  });

  // Fetch care reminders
  const { data: reminders, isLoading: remindersLoading } = useQuery({
    queryKey: ['tree-reminders'],
    queryFn: async () => {
      try {
        const response = await api.get('/user/tree-reminders');
        return response.data;
      } catch (error) {
        // Fallback mock data
        return {
          upcoming: [
            {
              id: 1,
              tree_id: 1,
              tree_species: "Oak Tree",
              action: "Water",
              due_date: "2024-04-01",
              priority: "medium",
              notes: "Regular watering needed for young trees"
            },
            {
              id: 2,
              tree_id: 1,
              tree_species: "Oak Tree",
              action: "Fertilize",
              due_date: "2024-04-05",
              priority: "low",
              notes: "Monthly fertilization schedule"
            }
          ],
          overdue: []
        };
      }
    }
  });

  // Record tree mutation
  const recordTree = useMutation({
    mutationFn: async (data: any) => {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (key === 'photo' && data[key]) {
          formData.append(key, data[key]);
        } else if (data[key]) {
          formData.append(key, data[key]);
        }
      });
      return api.post('/user/trees', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-trees'] });
      queryClient.invalidateQueries({ queryKey: ['tree-stats'] });
      setRecordDialogOpen(false);
      setTreeData({
        species: "",
        location: "",
        gps_coordinates: "",
        planting_date: "",
        quantity: 1,
        height: "",
        health_status: "healthy",
        notes: "",
        photo: null,
        group_id: ""
      });
      toast({
        title: "Tree Recorded",
        description: "Your tree has been successfully recorded.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record tree. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Update tree mutation
  const updateTree = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (key === 'photo' && data[key]) {
          formData.append(key, data[key]);
        } else if (data[key] !== undefined && data[key] !== null) {
          formData.append(key, data[key]);
        }
      });
      return api.put(`/user/trees/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-trees'] });
      queryClient.invalidateQueries({ queryKey: ['tree-stats'] });
      setUpdateDialogOpen(false);
      setUpdateData({
        height: "",
        health_status: "healthy",
        growth_stage: "",
        notes: "",
        photo: null,
        last_watered: "",
        fertilized: false,
        pest_treatment: ""
      });
      toast({
        title: "Tree Updated",
        description: "Tree growth details have been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update tree. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>, isUpdate = false) => {
    const file = event.target.files?.[0];
    if (file) {
      if (isUpdate) {
        setUpdateData({ ...updateData, photo: file });
      } else {
        setTreeData({ ...treeData, photo: file });
      }
    }
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setTreeData({
            ...treeData,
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

  const handleSubmitTree = () => {
    if (!treeData.species || !treeData.location || !treeData.planting_date) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    recordTree.mutate(treeData);
  };

  const handleUpdateTree = () => {
    if (!selectedTree) return;
    updateTree.mutate({ id: selectedTree.id, data: updateData });
  };

  const getHealthStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-100 text-green-800';
      case 'needs_water': return 'bg-blue-100 text-blue-800';
      case 'pest_damage': return 'bg-red-100 text-red-800';
      case 'dormant': return 'bg-amber-100 text-amber-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getGrowthStageIcon = (stage: string) => {
    switch (stage) {
      case 'seedling': return <Sprout className="w-4 h-4" />;
      case 'young': return <TreePine className="w-4 h-4" />;
      case 'mature': return <TreePine className="w-4 h-4" />;
      default: return <Leaf className="w-4 h-4" />;
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Award className="w-5 h-5 text-amber-600" />;
    return <Star className="w-5 h-5 text-gray-400" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Tree Planting Activities</h2>
          <p className="text-muted-foreground">
            Record trees, track growth, join challenges, and measure your environmental impact
          </p>
        </div>
        <Dialog open={recordDialogOpen} onOpenChange={setRecordDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Record Tree
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Record Planted Tree</DialogTitle>
              <DialogDescription>
                Document your tree planting contribution and track its growth
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tree Species *</Label>
                  <Select value={treeData.species} onValueChange={(value) => setTreeData({...treeData, species: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select species" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="oak">Oak</SelectItem>
                      <SelectItem value="pine">Pine</SelectItem>
                      <SelectItem value="maple">Maple</SelectItem>
                      <SelectItem value="eucalyptus">Eucalyptus</SelectItem>
                      <SelectItem value="acacia">Acacia</SelectItem>
                      <SelectItem value="baobab">Baobab</SelectItem>
                      <SelectItem value="mango">Mango</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    placeholder="Number of trees"
                    value={treeData.quantity}
                    onChange={(e) => setTreeData({...treeData, quantity: parseInt(e.target.value) || 1})}
                    min="1"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Planting Date *</Label>
                <Input
                  type="date"
                  value={treeData.planting_date}
                  onChange={(e) => setTreeData({...treeData, planting_date: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Location *</Label>
                  <Input
                    placeholder="Planting location"
                    value={treeData.location}
                    onChange={(e) => setTreeData({...treeData, location: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label>GPS Coordinates</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Latitude, Longitude"
                      value={treeData.gps_coordinates}
                      onChange={(e) => setTreeData({...treeData, gps_coordinates: e.target.value})}
                    />
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={handleGetCurrentLocation}
                      title="Get current location"
                    >
                      <MapPin className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Initial Height (Optional)</Label>
                  <Input
                    placeholder="e.g., 0.5m"
                    value={treeData.height}
                    onChange={(e) => setTreeData({...treeData, height: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Health Status</Label>
                  <Select value={treeData.health_status} onValueChange={(value) => setTreeData({...treeData, health_status: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="healthy">Healthy</SelectItem>
                      <SelectItem value="needs_water">Needs Water</SelectItem>
                      <SelectItem value="pest_damage">Pest Damage</SelectItem>
                      <SelectItem value="dormant">Dormant</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Planting Group (Optional)</Label>
                <Select value={treeData.group_id} onValueChange={(value) => setTreeData({...treeData, group_id: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select group" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No group</SelectItem>
                    {groupsData?.groups?.map((group: any) => (
                      <SelectItem key={group.id} value={group.id.toString()}>
                        {group.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea
                  placeholder="Additional details about planting conditions, soil type, etc."
                  value={treeData.notes}
                  onChange={(e) => setTreeData({...treeData, notes: e.target.value})}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Photo Evidence</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e)}
                    className="hidden"
                    id="tree-photo-upload"
                  />
                  <label htmlFor="tree-photo-upload" className="cursor-pointer">
                    {treeData.photo ? (
                      <div className="space-y-2">
                        <div className="w-16 h-16 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">
                          <Camera className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-sm text-green-600">{treeData.photo.name}</p>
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
              <Button variant="outline" onClick={() => setRecordDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmitTree} disabled={recordTree.isPending}>
                {recordTree.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Record Tree
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trees Planted</CardTitle>
            <TreePine className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{treeStats?.total_planted || 0}</div>
            <p className="text-xs text-muted-foreground">Total contribution</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CO₂ Absorbed</CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{treeStats?.co2_absorbed || 0} kg</div>
            <p className="text-xs text-muted-foreground">Environmental impact</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Survival Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{treeStats?.survival_rate || 0}%</div>
            <p className="text-xs text-muted-foreground">Healthy trees</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{treeStats?.current_streak || 0}</div>
            <p className="text-xs text-muted-foreground">Days active</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="my-trees" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="my-trees">My Trees</TabsTrigger>
          <TabsTrigger value="reminders">Care Reminders</TabsTrigger>
          <TabsTrigger value="groups">Groups & Challenges</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          <TabsTrigger value="impact">Impact</TabsTrigger>
        </TabsList>

        {/* My Trees Tab */}
        <TabsContent value="my-trees" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle>My Trees</CardTitle>
                  <CardDescription>
                    Track and manage all your planted trees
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
                        <SelectItem value="healthy">Healthy</SelectItem>
                        <SelectItem value="needs_water">Needs Water</SelectItem>
                        <SelectItem value="pest_damage">Pest Damage</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={filterSpecies} onValueChange={setFilterSpecies}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Species" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Species</SelectItem>
                        <SelectItem value="oak">Oak</SelectItem>
                        <SelectItem value="pine">Pine</SelectItem>
                        <SelectItem value="maple">Maple</SelectItem>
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
              {treesLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="p-4 border rounded-lg">
                      <Skeleton className="h-6 w-32 mb-2" />
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  ))}
                </div>
              ) : userTrees?.data?.length === 0 ? (
                <div className="text-center py-8">
                  <TreePine className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">You haven't recorded any trees yet</p>
                  <Button onClick={() => setRecordDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Record Your First Tree
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {userTrees?.data?.map((tree: any) => (
                    <Card key={tree.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="p-2 rounded-lg bg-green-100 text-green-600">
                                {getGrowthStageIcon(tree.growth_stage)}
                              </div>
                              <div>
                                <h3 className="font-semibold">{tree.species}</h3>
                                <p className="text-sm text-muted-foreground">{tree.location}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2 mt-2">
                              <Badge className={getHealthStatusColor(tree.health_status)}>
                                {tree.health_status.replace('_', ' ')}
                              </Badge>
                              <Badge variant="outline">
                                {tree.growth_stage}
                              </Badge>
                            </div>

                            <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                              <Calendar className="w-4 h-4" />
                              <span>Planted {new Date(tree.planting_date).toLocaleDateString()}</span>
                              {tree.height && (
                                <>
                                  <span>•</span>
                                  <span>Height: {tree.height}</span>
                                </>
                              )}
                            </div>

                            {tree.notes && (
                              <p className="text-sm text-muted-foreground mt-2">{tree.notes}</p>
                            )}

                            <div className="flex items-center gap-4 mt-3 text-sm">
                              <div className="flex items-center gap-1">
                                <Droplets className="w-4 h-4" />
                                <span>Last watered: {tree.last_watered ? new Date(tree.last_watered).toLocaleDateString() : 'Never'}</span>
                              </div>
                              {tree.fertilized && (
                                <div className="flex items-center gap-1">
                                  <Leaf className="w-4 h-4" />
                                  <span>Fertilized</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedTree(tree);
                                setUpdateData({
                                  height: tree.height || "",
                                  health_status: tree.health_status,
                                  growth_stage: tree.growth_stage,
                                  notes: tree.notes || "",
                                  photo: null,
                                  last_watered: tree.last_watered || "",
                                  fertilized: tree.fertilized || false,
                                  pest_treatment: ""
                                });
                                setUpdateDialogOpen(true);
                              }}
                            >
                              <Edit className="w-4 h-4 mr-1" />
                              Update
                            </Button>
                            <Button variant="outline" size="sm">
                              <Eye className="w-4 h-4 mr-1" />
                              View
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

        {/* Care Reminders Tab */}
        <TabsContent value="reminders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Care Reminders
              </CardTitle>
              <CardDescription>
                Stay on top of your tree care schedule with automated reminders
              </CardDescription>
            </CardHeader>
            <CardContent>
              {remindersLoading ? (
                <Skeleton className="h-32" />
              ) : (
                <div className="space-y-4">
                  {/* Upcoming Reminders */}
                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Upcoming Care
                    </h3>
                    {reminders?.upcoming?.length === 0 ? (
                      <p className="text-muted-foreground text-center py-4">No upcoming reminders</p>
                    ) : (
                      <div className="space-y-2">
                        {reminders?.upcoming?.map((reminder: any) => (
                          <div key={reminder.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${
                                reminder.action === 'Water' ? 'bg-blue-100 text-blue-600' :
                                reminder.action === 'Fertilize' ? 'bg-green-100 text-green-600' :
                                'bg-amber-100 text-amber-600'
                              }`}>
                                {reminder.action === 'Water' ? <Droplets className="w-4 h-4" /> :
                                 reminder.action === 'Fertilize' ? <Leaf className="w-4 h-4" /> :
                                 <AlertCircle className="w-4 h-4" />}
                              </div>
                              <div>
                                <p className="font-medium">{reminder.action} - {reminder.tree_species}</p>
                                <p className="text-sm text-muted-foreground">{reminder.notes}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge variant="outline" className={reminder.priority === 'high' ? 'border-red-500 text-red-500' : ''}>
                                {new Date(reminder.due_date).toLocaleDateString()}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Overdue Reminders */}
                  {reminders?.overdue && reminders.overdue.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2 text-red-600">
                        <AlertCircle className="w-4 h-4" />
                        Overdue Care
                      </h3>
                      <div className="space-y-2">
                        {reminders.overdue.map((reminder: any) => (
                          <div key={reminder.id} className="flex items-center justify-between p-3 border rounded-lg border-red-200 bg-red-50">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-red-100 text-red-600">
                                <AlertCircle className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="font-medium">{reminder.action} - {reminder.tree_species}</p>
                                <p className="text-sm text-muted-foreground">{reminder.notes}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge className="bg-red-100 text-red-800">
                                {new Date(reminder.due_date).toLocaleDateString()}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Groups & Challenges Tab */}
        <TabsContent value="groups" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Groups */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Group className="w-5 h-5" />
                  Planting Groups
                </CardTitle>
                <CardDescription>
                  Join community groups and collaborate on tree planting
                </CardDescription>
              </CardHeader>
              <CardContent>
                {groupsLoading ? (
                  <Skeleton className="h-32" />
                ) : groupsData?.groups?.length === 0 ? (
                  <div className="text-center py-4">
                    <Group className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">No groups available</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {groupsData?.groups?.map((group: any) => (
                      <div key={group.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{group.name}</h3>
                          {group.is_member ? (
                            <Badge className="bg-green-100 text-green-800">Member</Badge>
                          ) : (
                            <Button variant="outline" size="sm">Join</Button>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{group.description}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {group.member_count} members
                          </span>
                          <span className="flex items-center gap-1">
                            <TreePine className="w-4 h-4" />
                            {group.trees_planted} trees
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Challenges */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Active Challenges
                </CardTitle>
                <CardDescription>
                  Participate in challenges and earn rewards
                </CardDescription>
              </CardHeader>
              <CardContent>
                {groupsLoading ? (
                  <Skeleton className="h-32" />
                ) : groupsData?.challenges?.length === 0 ? (
                  <div className="text-center py-4">
                    <Target className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">No active challenges</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {groupsData?.challenges?.map((challenge: any) => (
                      <div key={challenge.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{challenge.title}</h3>
                          <Badge variant="outline">
                            {challenge.participants} participants
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{challenge.description}</p>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Progress</span>
                            <span>{challenge.current}/{challenge.target}</span>
                          </div>
                          <Progress value={(challenge.current / challenge.target) * 100} />
                        </div>
                        
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-xs text-muted-foreground">
                            Deadline: {new Date(challenge.deadline).toLocaleDateString()}
                          </span>
                          <span className="text-xs font-medium text-green-600">
                            Reward: {challenge.reward}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Leaderboard Tab */}
        <TabsContent value="leaderboard" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Global Leaderboard */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  Global Leaderboard
                </CardTitle>
                <CardDescription>
                  Top tree planters worldwide
                </CardDescription>
              </CardHeader>
              <CardContent>
                {leaderboardLoading ? (
                  <Skeleton className="h-32" />
                ) : (
                  <div className="space-y-3">
                    {leaderboard?.global?.map((entry: any) => (
                      <div key={entry.rank} className={`flex items-center justify-between p-3 rounded-lg ${
                        entry.is_user ? 'bg-emerald-50 border border-emerald-200' : ''
                      }`}>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100">
                            {getRankIcon(entry.rank)}
                          </div>
                          <div>
                            <p className="font-medium">
                              {entry.name}
                              {entry.is_user && <span className="text-emerald-600 ml-1">(You)</span>}
                            </p>
                            <p className="text-sm text-muted-foreground">{entry.country}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">{entry.trees} trees</div>
                          <div className="text-sm text-muted-foreground">{entry.score} pts</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Local Leaderboard */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Local Leaderboard
                </CardTitle>
                <CardDescription>
                  Top tree planters in your area
                </CardDescription>
              </CardHeader>
              <CardContent>
                {leaderboardLoading ? (
                  <Skeleton className="h-32" />
                ) : (
                  <div className="space-y-3">
                    {leaderboard?.local?.map((entry: any) => (
                      <div key={entry.rank} className={`flex items-center justify-between p-3 rounded-lg ${
                        entry.is_user ? 'bg-emerald-50 border border-emerald-200' : ''
                      }`}>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100">
                            {getRankIcon(entry.rank)}
                          </div>
                          <div>
                            <p className="font-medium">
                              {entry.name}
                              {entry.is_user && <span className="text-emerald-600 ml-1">(You)</span>}
                            </p>
                            <p className="text-sm text-muted-foreground">{entry.city}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">{entry.trees} trees</div>
                          <div className="text-sm text-muted-foreground">{entry.score} pts</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Impact Tab */}
        <TabsContent value="impact" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Environmental Impact */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Leaf className="w-5 h-5" />
                  Environmental Impact
                </CardTitle>
                <CardDescription>
                  Your contribution to the environment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{treeStats?.co2_absorbed || 0}</div>
                    <p className="text-sm text-muted-foreground">kg CO₂ Absorbed</p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{treeStats?.total_height || 0}</div>
                    <p className="text-sm text-muted-foreground">Total Height (m)</p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Oxygen Produced</span>
                    <span className="font-medium">{Math.round((treeStats?.co2_absorbed || 0) * 2.7)} kg/year</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Air Quality Index</span>
                    <span className="font-medium text-green-600">+{Math.round((treeStats?.total_planted || 0) * 0.8)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Biodiversity Support</span>
                    <span className="font-medium">{(treeStats?.total_planted || 0) * 3} species</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Personal Achievements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Personal Achievements
                </CardTitle>
                <CardDescription>
                  Your tree planting milestones
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-amber-100 text-amber-600">
                        <Sprout className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-medium">First Tree</p>
                        <p className="text-sm text-muted-foreground">Planted your first tree</p>
                      </div>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-green-100 text-green-600">
                        <TreePine className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-medium">Tree Planter</p>
                        <p className="text-sm text-muted-foreground">Planted 10 trees</p>
                      </div>
                    </div>
                    {(treeStats?.total_planted || 0) >= 10 ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-purple-100 text-purple-600">
                        <Crown className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-medium">Forest Guardian</p>
                        <p className="text-sm text-muted-foreground">Planted 50 trees</p>
                      </div>
                    </div>
                    {(treeStats?.total_planted || 0) >= 50 ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-emerald-600 mb-1">
                      #{treeStats?.rank || 'N/A'}
                    </div>
                    <p className="text-sm text-muted-foreground">Global Ranking</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Update Tree Dialog */}
      <Dialog open={updateDialogOpen} onOpenChange={setUpdateDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Update Tree Details</DialogTitle>
            <DialogDescription>
              Update growth information and care details for your tree
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Current Height</Label>
                <Input
                  placeholder="e.g., 1.5m"
                  value={updateData.height}
                  onChange={(e) => setUpdateData({...updateData, height: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <Label>Growth Stage</Label>
                <Select value={updateData.growth_stage} onValueChange={(value) => setUpdateData({...updateData, growth_stage: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select stage" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="seedling">Seedling</SelectItem>
                    <SelectItem value="young">Young</SelectItem>
                    <SelectItem value="mature">Mature</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Health Status</Label>
                <Select value={updateData.health_status} onValueChange={(value) => setUpdateData({...updateData, health_status: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="healthy">Healthy</SelectItem>
                    <SelectItem value="needs_water">Needs Water</SelectItem>
                    <SelectItem value="pest_damage">Pest Damage</SelectItem>
                    <SelectItem value="dormant">Dormant</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Last Watered</Label>
                <Input
                  type="date"
                  value={updateData.last_watered}
                  onChange={(e) => setUpdateData({...updateData, last_watered: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Care Notes</Label>
              <Textarea
                placeholder="Update on tree health, growth, care provided..."
                value={updateData.notes}
                onChange={(e) => setUpdateData({...updateData, notes: e.target.value})}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Pest Treatment (if applicable)</Label>
              <Input
                placeholder="Treatment applied for pests"
                value={updateData.pest_treatment}
                onChange={(e) => setUpdateData({...updateData, pest_treatment: e.target.value})}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="fertilized"
                checked={updateData.fertilized}
                onChange={(e) => setUpdateData({...updateData, fertilized: e.target.checked})}
              />
              <Label htmlFor="fertilized">Fertilized during this update</Label>
            </div>

            <div className="space-y-2">
              <Label>Update Photo (Optional)</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePhotoUpload(e, true)}
                  className="hidden"
                  id="update-photo-upload"
                />
                <label htmlFor="update-photo-upload" className="cursor-pointer">
                  {updateData.photo ? (
                    <div className="space-y-2">
                      <div className="w-16 h-16 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">
                        <Camera className="w-8 h-8 text-gray-400" />
                      </div>
                      <p className="text-sm text-green-600">{updateData.photo.name}</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Camera className="w-8 h-8 text-gray-400 mx-auto" />
                      <p className="text-sm text-gray-500">Click to upload photo</p>
                    </div>
                  )}
                </label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setUpdateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateTree} disabled={updateTree.isPending}>
              {updateTree.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Update Tree
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TreePlantingActivities;
