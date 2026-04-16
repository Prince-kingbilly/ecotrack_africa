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
    coordinates: { latitude: "", longitude: "" },
    planting_date: "",
    height: "",
    health_status: "Healthy",
    notes: "",
    group_id: "",
    challenge_id: ""
  });
  
  // Update form state
  const [updateData, setUpdateData] = useState({
    height: "",
    health_status: "Healthy",
    notes: "",
    last_cared_date: ""
  });

  // Fetch user's trees
  const { data: userTrees, isLoading: treesLoading } = useQuery({
    queryKey: ['user-trees', filterStatus, filterSpecies],
    queryFn: async () => {
      try {
        const response = await api.get('/trees', {
          params: {
            status: filterStatus !== 'all' ? filterStatus : undefined,
            species: filterSpecies !== 'all' ? filterSpecies : undefined,
            location: searchLocation || undefined
          }
        });
        return response.data;
      } catch (error) {
        console.error('Error fetching trees:', error);
        return { data: [], pagination: { total: 0, page: 1, limit: 10 } };
      }
    }
  });

  // Fetch tree statistics
  const { data: treeStats, isLoading: statsLoading } = useQuery({
    queryKey: ['tree-stats'],
    queryFn: async () => {
      try {
        const response = await api.get('/trees/total');
        return response.data;
      } catch (error) {
        console.error('Error fetching tree stats:', error);
        return { total: 0, stats: {} };
      }
    }
  });

  // Fetch care reminders
  const { data: careReminders, isLoading: remindersLoading } = useQuery({
    queryKey: ['care-reminders'],
    queryFn: async () => {
      try {
        const response = await api.get('/trees/reminders');
        return response.data;
      } catch (error) {
        console.error('Error fetching care reminders:', error);
        return { reminders: [], total: 0, overdue: 0 };
      }
    }
  });

  // Fetch groups
  const { data: groupsData, isLoading: groupsLoading } = useQuery({
    queryKey: ['tree-groups'],
    queryFn: async () => {
      try {
        const response = await api.get('/trees/groups');
        return response.data;
      } catch (error) {
        console.error('Error fetching groups:', error);
        return { groups: [], total: 0 };
      }
    }
  });

  // Fetch challenges
  const { data: challengesData, isLoading: challengesLoading } = useQuery({
    queryKey: ['tree-challenges'],
    queryFn: async () => {
      try {
        const response = await api.get('/trees/challenges');
        return response.data;
      } catch (error) {
        console.error('Error fetching challenges:', error);
        return { challenges: [], total: 0 };
      }
    }
  });

  // Fetch leaderboard
  const { data: leaderboardData, isLoading: leaderboardLoading } = useQuery({
    queryKey: ['tree-leaderboard'],
    queryFn: async () => {
      try {
        const response = await api.get('/trees/leaderboard', {
          params: { type: 'individual', time_range: 'all' }
        });
        return response.data;
      } catch (error) {
        console.error('Error fetching leaderboard:', error);
        return { leaderboard: [], total: 0 };
      }
    }
  });

  // Fetch impact statistics
  const { data: impactData, isLoading: impactLoading } = useQuery({
    queryKey: ['tree-impact'],
    queryFn: async () => {
      try {
        const response = await api.get('/trees/impact');
        return response.data;
      } catch (error) {
        console.error('Error fetching impact data:', error);
        return { impact: {} };
      }
    }
  });

  // Record tree mutation
  const recordTreeMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await api.post('/trees/plant', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-trees'] });
      queryClient.invalidateQueries({ queryKey: ['tree-stats'] });
      setRecordDialogOpen(false);
      toast({
        title: "Success!",
        description: "Tree recorded successfully",
      });
      // Reset form
      setTreeData({
        species: "",
        location: "",
        coordinates: { latitude: "", longitude: "" },
        planting_date: "",
        height: "",
        health_status: "Healthy",
        notes: "",
        group_id: "",
        challenge_id: ""
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to record tree",
        variant: "destructive",
      });
    }
  });

  // Update tree mutation
  const updateTreeMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await api.patch(`/trees/${id}/update`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-trees'] });
      queryClient.invalidateQueries({ queryKey: ['care-reminders'] });
      setUpdateDialogOpen(false);
      toast({
        title: "Success!",
        description: "Tree updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to update tree",
        variant: "destructive",
      });
    }
  });

  // Care for tree mutation
  const careTreeMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await api.post(`/trees/${id}/care`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-trees'] });
      queryClient.invalidateQueries({ queryKey: ['care-reminders'] });
      toast({
        title: "Success!",
        description: "Tree care recorded successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to record tree care",
        variant: "destructive",
      });
    }
  });

  // Join group mutation
  const joinGroupMutation = useMutation({
    mutationFn: async (groupId: string) => {
      const response = await api.post(`/trees/groups/${groupId}/join`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tree-groups'] });
      toast({
        title: "Success!",
        description: "Joined group successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to join group",
        variant: "destructive",
      });
    }
  });

  // Join challenge mutation
  const joinChallengeMutation = useMutation({
    mutationFn: async (challengeId: string) => {
      const response = await api.post(`/trees/challenges/${challengeId}/join`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tree-challenges'] });
      toast({
        title: "Success!",
        description: "Joined challenge successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to join challenge",
        variant: "destructive",
      });
    }
  });

  const handleRecordTree = () => {
    if (!treeData.species || !treeData.location) {
      toast({
        title: "Error",
        description: "Species and location are required",
        variant: "destructive",
      });
      return;
    }

    const data = {
      ...treeData,
      coordinates: treeData.coordinates.latitude && treeData.coordinates.longitude 
        ? { 
            latitude: parseFloat(treeData.coordinates.latitude), 
            longitude: parseFloat(treeData.coordinates.longitude) 
          } 
        : null,
      height: treeData.height ? parseFloat(treeData.height) : undefined,
      planting_date: treeData.planting_date || new Date().toISOString()
    };

    recordTreeMutation.mutate(data);
  };

  const handleUpdateTree = () => {
    if (!selectedTree) return;

    const data: any = {};
    if (updateData.height) data.height = parseFloat(updateData.height);
    if (updateData.health_status) data.health_status = updateData.health_status;
    if (updateData.notes) data.notes = updateData.notes;
    if (updateData.last_cared_date) data.last_cared_date = updateData.last_cared_date;

    updateTreeMutation.mutate({ id: selectedTree.id, data });
  };

  const handleCareTree = (treeId: string) => {
    careTreeMutation.mutate({ 
      id: treeId, 
      data: { 
        care_type: 'general',
        notes: 'Routine care performed'
      } 
    });
  };

  const handleJoinGroup = (groupId: string) => {
    joinGroupMutation.mutate(groupId);
  };

  const handleJoinChallenge = (challengeId: string) => {
    joinChallengeMutation.mutate(challengeId);
  };

  const getHealthStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'healthy': return 'bg-green-100 text-green-800';
      case 'stressed': return 'bg-yellow-100 text-yellow-800';
      case 'diseased': return 'bg-red-100 text-red-800';
      case 'dead': return 'bg-gray-100 text-gray-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Tree Planting Activities</h1>
          <p className="text-muted-foreground">Track your tree planting journey and environmental impact</p>
        </div>
        <Dialog open={recordDialogOpen} onOpenChange={setRecordDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Record Tree
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Record New Tree</DialogTitle>
              <DialogDescription>
                Add a new tree to your planting record
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="species" className="text-right">
                  Species
                </Label>
                <Input
                  id="species"
                  value={treeData.species}
                  onChange={(e) => setTreeData({ ...treeData, species: e.target.value })}
                  className="col-span-3"
                  placeholder="e.g., Oak, Pine, Mango"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="location" className="text-right">
                  Location
                </Label>
                <Input
                  id="location"
                  value={treeData.location}
                  onChange={(e) => setTreeData({ ...treeData, location: e.target.value })}
                  className="col-span-3"
                  placeholder="e.g., Community Garden"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="latitude" className="text-right">
                  Latitude
                </Label>
                <Input
                  id="latitude"
                  value={treeData.coordinates.latitude}
                  onChange={(e) => setTreeData({ 
                    ...treeData, 
                    coordinates: { ...treeData.coordinates, latitude: e.target.value }
                  })}
                  className="col-span-3"
                  placeholder="e.g., -1.9441"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="longitude" className="text-right">
                  Longitude
                </Label>
                <Input
                  id="longitude"
                  value={treeData.coordinates.longitude}
                  onChange={(e) => setTreeData({ 
                    ...treeData, 
                    coordinates: { ...treeData.coordinates, longitude: e.target.value }
                  })}
                  className="col-span-3"
                  placeholder="e.g., 30.0619"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="height" className="text-right">
                  Height (cm)
                </Label>
                <Input
                  id="height"
                  type="number"
                  value={treeData.height}
                  onChange={(e) => setTreeData({ ...treeData, height: e.target.value })}
                  className="col-span-3"
                  placeholder="e.g., 150"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="health" className="text-right">
                  Health Status
                </Label>
                <Select value={treeData.health_status} onValueChange={(value) => setTreeData({ ...treeData, health_status: value })}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select health status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Healthy">Healthy</SelectItem>
                    <SelectItem value="Stressed">Stressed</SelectItem>
                    <SelectItem value="Diseased">Diseased</SelectItem>
                    <SelectItem value="Dead">Dead</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="notes" className="text-right">
                  Notes
                </Label>
                <Textarea
                  id="notes"
                  value={treeData.notes}
                  onChange={(e) => setTreeData({ ...treeData, notes: e.target.value })}
                  className="col-span-3"
                  placeholder="Additional notes about this tree..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" onClick={handleRecordTree} disabled={recordTreeMutation.isPending}>
                {recordTreeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Record Tree
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Trees</CardTitle>
            <TreePine className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{treeStats?.total || 0}</div>
            <p className="text-xs text-muted-foreground">Trees planted</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CO2 Absorbed</CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{treeStats?.stats?.total_co2_offset || 0} kg</div>
            <p className="text-xs text-muted-foreground">Environmental impact</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Care Reminders</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{careReminders?.overdue || 0}</div>
            <p className="text-xs text-muted-foreground">Trees needing care</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Your Rank</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {leaderboardData?.leaderboard?.find((entry: any) => entry.user_id === user?.id)?.rank || '-'}
            </div>
            <p className="text-xs text-muted-foreground">Leaderboard position</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="trees" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="trees">My Trees</TabsTrigger>
          <TabsTrigger value="reminders">Care</TabsTrigger>
          <TabsTrigger value="groups">Groups</TabsTrigger>
          <TabsTrigger value="challenges">Challenges</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          <TabsTrigger value="impact">Impact</TabsTrigger>
        </TabsList>

        <TabsContent value="trees" className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Healthy">Healthy</SelectItem>
                  <SelectItem value="Stressed">Stressed</SelectItem>
                  <SelectItem value="Diseased">Diseased</SelectItem>
                  <SelectItem value="Dead">Dead</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="Search location..."
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="w-[250px]"
              />
            </div>
          </div>

          {treesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <Card key={i}>
                  <Skeleton className="h-48 w-full" />
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userTrees?.data?.map((tree: any) => (
                <Card key={tree.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{tree.species}</CardTitle>
                        <CardDescription className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {tree.location}
                        </CardDescription>
                      </div>
                      <Badge className={getHealthStatusColor(tree.health_status)}>
                        {tree.health_status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Height:</span>
                        <span>{tree.height || 0} cm</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Planted:</span>
                        <span>{new Date(tree.planting_date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Last Cared:</span>
                        <span>
                          {tree.last_cared_date 
                            ? new Date(tree.last_cared_date).toLocaleDateString()
                            : 'Never'
                          }
                        </span>
                      </div>
                      {tree.notes && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {tree.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedTree(tree);
                          setUpdateData({
                            height: tree.height?.toString() || "",
                            health_status: tree.health_status,
                            notes: tree.notes || "",
                            last_cared_date: ""
                          });
                          setUpdateDialogOpen(true);
                        }}
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Update
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleCareTree(tree.id)}
                        disabled={careTreeMutation.isPending}
                      >
                        <Heart className="h-3 w-3 mr-1" />
                        Care
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="reminders" className="space-y-4">
          {remindersLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <Skeleton className="h-20 w-full" />
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {careReminders?.reminders?.map((reminder: any) => (
                <Card key={reminder.tree_id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-semibold">{reminder.tree_species}</h4>
                        <p className="text-sm text-muted-foreground">{reminder.location}</p>
                        <p className="text-sm">
                          Last cared: {new Date(reminder.last_cared_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge className={getPriorityColor(reminder.priority)}>
                          {reminder.priority} priority
                        </Badge>
                        {reminder.days_overdue > 0 && (
                          <p className="text-sm text-red-600 mt-1">
                            {reminder.days_overdue} days overdue
                          </p>
                        )}
                        <Button
                          size="sm"
                          className="mt-2"
                          onClick={() => handleCareTree(reminder.tree_id)}
                        >
                          Care Now
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {careReminders?.reminders?.length === 0 && (
                <Card>
                  <CardContent className="p-8 text-center">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold">All trees cared for!</h3>
                    <p className="text-muted-foreground">No trees need care right now.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="groups" className="space-y-4">
          {groupsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i}>
                  <Skeleton className="h-32 w-full" />
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groupsData?.groups?.map((group: any) => (
                <Card key={group.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{group.name}</CardTitle>
                        <CardDescription>{group.description}</CardDescription>
                      </div>
                      <Badge variant={group.is_member ? "default" : "outline"}>
                        {group.is_member ? "Member" : "Join"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Members:</span>
                        <span>{group.member_count}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Trees Planted:</span>
                        <span>{group.tree_count}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Location:</span>
                        <span>{group.location}</span>
                      </div>
                    </div>
                    <Button
                      className="w-full mt-4"
                      variant={group.is_member ? "outline" : "default"}
                      onClick={() => handleJoinGroup(group.id)}
                      disabled={group.is_member || joinGroupMutation.isPending}
                    >
                      {group.is_member ? "Already Member" : "Join Group"}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="challenges" className="space-y-4">
          {challengesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i}>
                  <Skeleton className="h-32 w-full" />
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {challengesData?.challenges?.map((challenge: any) => (
                <Card key={challenge.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{challenge.title}</CardTitle>
                        <CardDescription>{challenge.description}</CardDescription>
                      </div>
                      <Badge variant={challenge.is_participating ? "default" : "outline"}>
                        {challenge.is_participating ? "Participating" : "Join"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Target:</span>
                        <span>{challenge.target_trees} trees</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Progress:</span>
                        <span>{challenge.tree_count || 0} trees</span>
                      </div>
                      <Progress value={(challenge.tree_count || 0) / challenge.target_trees * 100} className="mt-2" />
                      <div className="flex justify-between text-sm">
                        <span>Participants:</span>
                        <span>{challenge.participant_count}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Ends:</span>
                        <span>{new Date(challenge.end_date).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <Button
                      className="w-full mt-4"
                      variant={challenge.is_participating ? "outline" : "default"}
                      onClick={() => handleJoinChallenge(challenge.id)}
                      disabled={challenge.is_participating || joinChallengeMutation.isPending}
                    >
                      {challenge.is_participating ? "Already Joined" : "Join Challenge"}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-4">
          {leaderboardLoading ? (
            <div className="space-y-4">
              {[...Array(10)].map((_, i) => (
                <Card key={i}>
                  <Skeleton className="h-16 w-full" />
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  Tree Planting Leaderboard
                </CardTitle>
                <CardDescription>Top tree planters in the community</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {leaderboardData?.leaderboard?.map((entry: any, index: number) => (
                    <div key={entry.user_id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                          {entry.rank}
                        </div>
                        <div>
                          <p className="font-semibold">{entry.display_name}</p>
                          <p className="text-sm text-muted-foreground">{entry.trees_planted} trees</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{entry.total_co2} kg CO2</p>
                        <p className="text-sm text-muted-foreground">{entry.total_height} cm total</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="impact" className="space-y-4">
          {impactLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <Card key={i}>
                  <Skeleton className="h-32 w-full" />
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TreePine className="h-5 w-5" />
                    Total Trees
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{impactData?.impact?.total_trees || 0}</div>
                  <p className="text-sm text-muted-foreground">Trees planted</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Leaf className="h-5 w-5" />
                    CO2 Absorbed
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{impactData?.impact?.co2_absorbed_kg || 0} kg</div>
                  <p className="text-sm text-muted-foreground">Per year</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wind className="h-5 w-5" />
                    Oxygen Produced
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{impactData?.impact?.oxygen_produced_kg || 0} kg</div>
                  <p className="text-sm text-muted-foreground">Per year</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mountain className="h-5 w-5" />
                    Area Covered
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{impactData?.impact?.area_covered_hectares || 0} ha</div>
                  <p className="text-sm text-muted-foreground">Land area</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Droplets className="h-5 w-5" />
                    Water Filtered
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{impactData?.impact?.water_filtered_liters || 0} L</div>
                  <p className="text-sm text-muted-foreground">Per year</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Biodiversity Score
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{impactData?.impact?.biodiversity_score || 0}</div>
                  <p className="text-sm text-muted-foreground">Species diversity</p>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Update Tree Dialog */}
      <Dialog open={updateDialogOpen} onOpenChange={setUpdateDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Update Tree</DialogTitle>
            <DialogDescription>
              Update growth details and health status
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="update-height" className="text-right">
                Height (cm)
              </Label>
              <Input
                id="update-height"
                type="number"
                value={updateData.height}
                onChange={(e) => setUpdateData({ ...updateData, height: e.target.value })}
                className="col-span-3"
                placeholder="e.g., 150"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="update-health" className="text-right">
                Health Status
              </Label>
              <Select value={updateData.health_status} onValueChange={(value) => setUpdateData({ ...updateData, health_status: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select health status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Healthy">Healthy</SelectItem>
                  <SelectItem value="Stressed">Stressed</SelectItem>
                  <SelectItem value="Diseased">Diseased</SelectItem>
                  <SelectItem value="Dead">Dead</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="update-notes" className="text-right">
                Notes
              </Label>
              <Textarea
                id="update-notes"
                value={updateData.notes}
                onChange={(e) => setUpdateData({ ...updateData, notes: e.target.value })}
                className="col-span-3"
                placeholder="Update notes..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" onClick={handleUpdateTree} disabled={updateTreeMutation.isPending}>
              {updateTreeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Tree
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TreePlantingActivities;
