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
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { 
  User, 
  Settings, 
  History, 
  Trophy, 
  Star, 
  Award, 
  Target, 
  TrendingUp, 
  Calendar, 
  MapPin, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  TreePine, 
  Factory, 
  Droplets, 
  Leaf, 
  Shield, 
  Zap, 
  Heart, 
  MessageSquare, 
  Share2, 
  Eye, 
  Edit, 
  Camera,
  Mail,
  Phone,
  Globe,
  Flag,
  Users,
  Activity,
  BarChart3,
  Sparkles,
  Medal,
  Crown,
  Gem
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";

const AccountProfileManagement = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [profileData, setProfileData] = useState({
    display_name: "",
    email: "",
    phone: "",
    bio: "",
    location: "",
    country: "",
    preferred_language: "english"
  });

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  
  // Fetch user profile
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: async () => {
      try {
        const response = await api.get('/users/me/profile');
        console.log('🔍 Raw API response:', response);
        console.log('🔍 Response data:', response.data);
        return response.data as { user: any; success: boolean };
      } catch (error) {
        console.log('🔍 Profile query error:', error);
        throw error;
      }
    },
  });

  // Update profile data when profile query succeeds
  useEffect(() => {
    console.log('🔍 Profile data received:', profile);
    console.log('🔍 Profile structure:', JSON.stringify(profile, null, 2));
    if (profile && !profileLoading) {
      console.log('🔍 Setting profile data from:', profile.user);
      setProfileData({
        display_name: profile.user?.display_name || "",
        email: profile.user?.email || "",
        phone: profile.user?.phone || "",
        bio: profile.user?.bio || "",
        location: profile.user?.location || "",
        country: profile.user?.country || "",
        preferred_language: profile.user?.preferred_language || "english"
      });
    }
  }, [profile, profileLoading]);

  // Fetch activity history
  const { data: activities, isLoading: activitiesLoading } = useQuery({
    queryKey: ['user-activities'],
    queryFn: async () => {
      try {
        const response = await api.get('/users/me/activities');
        return response.data || { activities: [], total: 0 };
      } catch (error) {
        return { activities: [], total: 0 };
      }
    }
  });

  // Fetch points and achievements
  const { data: achievements, isLoading: achievementsLoading } = useQuery({
    queryKey: ['user-achievements'],
    queryFn: async () => {
      try {
        const response = await api.get('/users/me/achievements');
        return response.data || { achievements: { unlocked: [], in_progress: [] }, user_stats: { points: 0, level: 1, streak_days: 0 } };
      } catch (error) {
        return { achievements: { unlocked: [], in_progress: [] }, user_stats: { points: 0, level: 1, streak_days: 0 } };
      }
    }
  });

  // Update profile mutation
  const updateProfile = useMutation({
    mutationFn: async (data: typeof profileData) => {
      console.log('🔍 Sending profile update data:', data);
      const response = await api.put('/users/me/profile', data);
      console.log('🔍 Profile update response:', response);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      });
      setProfileDialogOpen(false);
    },
    onError: (error: any) => {
      console.log('🔍 Profile update error:', error);
      toast({
        title: "Update Failed",
        description: error.message || 'Failed to update profile',
        variant: "destructive",
      });
    }
  });

  // Upload avatar mutation
  const uploadAvatar = useMutation({
    mutationFn: async (file: File) => {
      setUploadingImage(true);
      
      try {
        const formData = new FormData();
        formData.append('profile_image', file);
        
        const response = await fetch('http://localhost:3002/api/users/me/avatar/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: formData
        });
        
        if (!response.ok) {
          throw new Error('Upload failed');
        }
        
        return response.json();
      } catch (error) {
        throw error;
      } finally {
        setUploadingImage(false);
        setSelectedImage(null);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      toast({
        title: "Avatar Updated",
        description: "Your profile picture has been updated successfully.",
      });
    },
    onError: (error: any) => {
      console.log('🔍 Avatar upload error:', error);
      toast({
        title: "Upload Failed",
        description: error.message || 'Failed to upload image',
        variant: "destructive",
      });
    }
  });

  const handleProfileUpdate = () => {
    updateProfile.mutate(profileData);
  };

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadAvatar.mutate(file);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'report_submitted': return <AlertTriangle className="w-4 h-4" />;
      case 'tree_planted': return <TreePine className="w-4 h-4" />;
      case 'waste_reported': return <Factory className="w-4 h-4" />;
      case 'pollution_reported': return <Droplets className="w-4 h-4" />;
      case 'achievement_unlocked': return <Trophy className="w-4 h-4" />;
      case 'profile_updated': return <User className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'report_submitted': return 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400';
      case 'tree_planted': return 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400';
      case 'waste_reported': return 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400';
      case 'pollution_reported': return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
      case 'achievement_unlocked': return 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400';
      case 'profile_updated': return 'bg-slate-100 text-slate-600 dark:bg-slate-900/30 dark:text-slate-400';
      default: return 'bg-gray-100 text-gray-600 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getAchievementIcon = (tier: string) => {
    switch (tier) {
      case 'bronze': return <Medal className="w-6 h-6 text-amber-600" />;
      case 'silver': return <Award className="w-6 h-6 text-gray-400" />;
      case 'gold': return <Trophy className="w-6 h-6 text-yellow-500" />;
      case 'platinum': return <Crown className="w-6 h-6 text-purple-500" />;
      case 'diamond': return <Gem className="w-6 h-6 text-blue-500" />;
      default: return <Star className="w-6 h-6 text-gray-400" />;
    }
  };

  const getLevelColor = (level: number) => {
    if (level >= 50) return 'text-purple-600 bg-purple-100 dark:bg-purple-900/30';
    if (level >= 30) return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30';
    if (level >= 20) return 'text-green-600 bg-green-100 dark:bg-green-900/30';
    if (level >= 10) return 'text-amber-600 bg-amber-100 dark:bg-amber-900/30';
    return 'text-gray-600 bg-gray-100 dark:bg-gray-900/30';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Account & Profile Management</h2>
          <p className="text-muted-foreground">
            Manage your profile, view activity history, and track your achievements
          </p>
        </div>
      </div>

      {/* Profile Overview */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4">
              <div className="relative inline-block">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white text-3xl font-bold">
                  {profile?.user?.display_name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                  id="avatar-upload"
                />
                <Button 
                  size="sm" 
                  className="absolute bottom-0 right-0 rounded-full w-8 h-8 p-0 bg-emerald-600 hover:bg-emerald-700"
                  onClick={() => {
                    const uploadInput = document.getElementById('avatar-upload') as HTMLInputElement;
                    uploadInput?.click();
                  }}
                  disabled={uploadingImage}
                >
                  {uploadingImage ? (
                    <div className="w-4 h-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  ) : (
                    <Camera className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
            <CardTitle className="text-xl">{profile?.user?.display_name || 'User'}</CardTitle>
            <CardDescription>
              @{profile?.user?.email?.split('@')[0] || 'user'}
            </CardDescription>
            <div className="flex items-center justify-center gap-2 mt-2">
              <Badge className={getLevelColor(profile?.user?.level || 1)}>
                Level {profile?.user?.level || 1}
              </Badge>
              <Badge variant="outline">
                {profile?.user?.points || 0} points
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span>{profile?.user?.email || 'No email'}</span>
              </div>
              {profile?.user?.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <span>{profile.user.phone}</span>
                </div>
              )}
              {profile?.user?.location && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{profile.user.location}</span>
                </div>
              )}
              {profile?.user?.country && (
                <div className="flex items-center gap-2 text-sm">
                  <Flag className="w-4 h-4 text-muted-foreground" />
                  <span>{profile.user.country}</span>
                </div>
              )}
            </div>
            
            <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Edit Profile</DialogTitle>
                  <DialogDescription>
                    Update your personal information and preferences
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Display Name</Label>
                    <Input
                      placeholder="Enter your name"
                      value={profileData.display_name}
                      onChange={(e) => setProfileData({...profileData, display_name: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input
                      placeholder="Enter your phone number"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input
                      placeholder="City, Country"
                      value={profileData.location}
                      onChange={(e) => setProfileData({...profileData, location: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Country</Label>
                    <Input
                      placeholder="Country"
                      value={profileData.country}
                      onChange={(e) => setProfileData({...profileData, country: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Bio</Label>
                    <Textarea
                      placeholder="Tell us about yourself..."
                      value={profileData.bio}
                      onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Preferred Language</Label>
                    <Select value={profileData.preferred_language} onValueChange={(value) => setProfileData({...profileData, preferred_language: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="english">English</SelectItem>
                        <SelectItem value="french">French</SelectItem>
                        <SelectItem value="swahili">Swahili</SelectItem>
                        <SelectItem value="arabic">Arabic</SelectItem>
                        <SelectItem value="portuguese">Portuguese</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setProfileDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleProfileUpdate} disabled={updateProfile.isPending}>
                    {updateProfile.isPending && <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />}
                    Save Changes
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <div className="md:col-span-2 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Points</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {achievementsLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">{achievements?.total_points || 0}</div>
              )}
              <p className="text-xs text-muted-foreground">Lifetime points</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Reports</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {achievementsLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">{achievements?.total_reports || 0}</div>
              )}
              <p className="text-xs text-muted-foreground">Submitted</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Trees</CardTitle>
              <TreePine className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {achievementsLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">{achievements?.trees_planted || 0}</div>
              )}
              <p className="text-xs text-muted-foreground">Contributed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rank</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {achievementsLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">#{achievements?.rank || 'N/A'}</div>
              )}
              <p className="text-xs text-muted-foreground">Global ranking</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="activity">Activity History</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {profileLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  ))
                ) : (
                  <>
                    <div>
                      <Label className="text-sm text-muted-foreground">Full Name</Label>
                      <p className="font-medium">{profile?.user?.display_name || 'Not set'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Email Address</Label>
                      <p className="font-medium">{profile?.user?.email || 'Not set'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Phone Number</Label>
                      <p className="font-medium">{profile?.user?.phone || 'Not set'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Location</Label>
                      <p className="font-medium">{profile?.user?.location || 'Not set'}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Country</Label>
                      <p className="font-medium">{profile?.user?.country || 'Not set'}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Account Statistics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {achievementsLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  ))
                ) : (
                  <>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Member Since</span>
                      <span className="font-medium">
                        {profile?.user?.created_at ? new Date(profile.user.created_at).toLocaleDateString() : 'Unknown'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Account Status</span>
                      <Badge className="bg-green-100 text-green-800">Active</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Verification Status</span>
                      <Badge variant="outline">Verified</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Current Level</span>
                      <span className="font-medium">Level {profile?.level || 1}</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Progress to Next Level</span>
                        <span className="font-medium">
                          {achievements?.points_to_next_level || 0} points needed
                        </span>
                      </div>
                      <Progress 
                        value={achievements?.level_progress || 0} 
                        className="h-2"
                      />
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {profile?.user?.bio && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  About Me
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{profile?.user?.bio || 'No bio'}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Activity History Tab */}
        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                Recent Activity
              </CardTitle>
              <CardDescription>
                Your recent environmental contributions and activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              {activitiesLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="w-10 h-10 rounded-full" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))}
                </div>
              ) : activities?.data?.length === 0 ? (
                <div className="text-center py-8">
                  <History className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No activity history found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activities?.data?.map((activity: any) => (
                    <div key={activity.id} className="flex items-start gap-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                      <div className={`p-2 rounded-full ${getActivityColor(activity.type)}`}>
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{activity.title}</p>
                        <p className="text-sm text-muted-foreground">{activity.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {new Date(activity.created_at).toLocaleString()}
                          </span>
                          {activity.points_earned && (
                            <Badge variant="outline" className="text-xs">
                              +{activity.points_earned} points
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">{activity.status}</div>
                        {activity.location && (
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {activity.location}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Points & Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {achievementsLoading ? (
                  <Skeleton className="h-32" />
                ) : (
                  <>
                    <div className="text-center">
                      <div className="text-4xl font-bold text-emerald-600 mb-2">
                        {achievements?.total_points || 0}
                      </div>
                      <p className="text-sm text-muted-foreground">Total Points Earned</p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Level Progress</span>
                        <span>{achievements?.level_progress || 0}%</span>
                      </div>
                      <Progress value={achievements?.level_progress || 0} />
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div className="p-3 bg-muted rounded-lg">
                        <div className="text-2xl font-bold">{achievements?.streak_days || 0}</div>
                        <p className="text-xs text-muted-foreground">Day Streak</p>
                      </div>
                      <div className="p-3 bg-muted rounded-lg">
                        <div className="text-2xl font-bold">{achievements?.monthly_points || 0}</div>
                        <p className="text-xs text-muted-foreground">Monthly Points</p>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  Recent Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                {achievementsLoading ? (
                  <Skeleton className="h-32" />
                ) : achievements?.achievements?.unlocked?.length === 0 ? (
                  <div className="text-center py-4">
                    <Trophy className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No achievements yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {achievements?.achievements?.unlocked?.slice(0, 5).map((achievement: any) => (
                      <div key={achievement.id} className="flex items-center gap-3 p-3 rounded-lg border">
                        {getAchievementIcon(achievement.tier)}
                        <div className="flex-1">
                          <p className="font-medium text-sm">{achievement.name}</p>
                          <p className="text-xs text-muted-foreground">{achievement.description}</p>
                        </div>
                        <Badge className="text-xs">
                          {achievement.points} pts
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                All Achievements
              </CardTitle>
              <CardDescription>
                Your collection of environmental achievements
              </CardDescription>
            </CardHeader>
            <CardContent>
              {achievementsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <Skeleton className="h-12 w-12 rounded-full mx-auto mb-2" />
                        <Skeleton className="h-4 w-24 mx-auto mb-1" />
                        <Skeleton className="h-3 w-32 mx-auto" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : achievements?.achievements?.unlocked?.length === 0 ? (
                <div className="text-center py-8">
                  <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Start contributing to unlock achievements!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {achievements?.achievements?.unlocked?.map((achievement: any) => (
                    <Card key={achievement.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4 text-center">
                        <div className="mx-auto mb-3">
                          {getAchievementIcon(achievement.tier)}
                        </div>
                        <h3 className="font-medium text-sm mb-1">{achievement.name}</h3>
                        <p className="text-xs text-muted-foreground mb-2">{achievement.description}</p>
                        <div className="flex items-center justify-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {achievement.tier}
                          </Badge>
                          <Badge className="text-xs">
                            {achievement.points} pts
                          </Badge>
                        </div>
                        {achievement.unlocked_at && (
                          <p className="text-xs text-muted-foreground mt-2">
                            Unlocked {new Date(achievement.unlocked_at).toLocaleDateString()}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AccountProfileManagement;