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
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { 
  Bell, 
  Mail, 
  Smartphone, 
  Settings, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  TrendingUp, 
  Activity, 
  Info, 
  X, 
  Eye, 
  EyeOff, 
  Volume2, 
  VolumeX, 
  Zap, 
  Wind, 
  Droplets, 
  Factory, 
  TreePine, 
  MapPin, 
  Calendar, 
  User, 
  Filter, 
  Search, 
  RefreshCw, 
  Trash2, 
  Edit, 
  Plus,
  Loader2,
  Globe,
  Shield,
  AlertCircle,
  MessageSquare,
  Heart,
  Share2,
  Download,
  Archive,
  MarkAsRead,
  Unread,
  Users,
  BarChart3
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";

const NotificationsAlerts = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<any>(null);
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Notification settings state
  const [notificationSettings, setNotificationSettings] = useState({
    email_notifications: true,
    sms_notifications: false,
    push_notifications: true,
    report_updates: true,
    pollution_alerts: true,
    tree_care_reminders: true,
    community_activities: true,
    system_updates: false,
    weekly_digest: true,
    emergency_alerts: true,
    email_address: user?.email || "",
    phone_number: user?.phone || "",
    notification_frequency: "immediate",
    quiet_hours_enabled: false,
    quiet_hours_start: "22:00",
    quiet_hours_end: "08:00"
  });

  // Fetch notifications
  const { data: notifications, isLoading: notificationsLoading } = useQuery({
    queryKey: ['notifications', filterType, filterStatus],
    queryFn: async () => {
      try {
        const response = await api.get('/user/notifications', {
          params: {
            type: filterType !== 'all' ? filterType : undefined,
            status: filterStatus !== 'all' ? filterStatus : undefined,
            search: searchQuery || undefined
          }
        });
        return response.data;
      } catch (error) {
        // Fallback mock data
        return {
          data: [
            {
              id: 1,
              type: "report_update",
              title: "Waste Report Status Updated",
              message: "Your waste report in Kigali Market has been updated to 'Investigating'",
              status: "unread",
              priority: "medium",
              created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
              action_url: "/dashboard/waste",
              metadata: {
                report_id: 123,
                report_type: "waste",
                location: "Kigali Market"
              }
            },
            {
              id: 2,
              type: "pollution_alert",
              title: "High Air Pollution Alert",
              message: "Air quality in your area has reached unhealthy levels. Limit outdoor activities.",
              status: "unread",
              priority: "high",
              created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
              action_url: "/dashboard/pollution",
              metadata: {
                aqi_level: 165,
                location: "Kigali Central",
                pollutant: "PM2.5"
              }
            },
            {
              id: 3,
              type: "tree_care_reminder",
              title: "Tree Care Reminder",
              message: "Your Oak tree needs watering. Last watered 3 days ago.",
              status: "read",
              priority: "low",
              created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
              action_url: "/dashboard/trees",
              metadata: {
                tree_id: 456,
                tree_species: "Oak",
                last_care: "2024-03-28"
              }
            },
            {
              id: 4,
              type: "community_activity",
              title: "New Tree Planting Event",
              message: "Join us for a community tree planting event this weekend at City Park.",
              status: "read",
              priority: "medium",
              created_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
              action_url: "/dashboard/trees",
              metadata: {
                event_id: 789,
                event_date: "2024-04-06",
                location: "City Park",
                participants: 23
              }
            }
          ],
          total: 4,
          unread: 2,
          high_priority: 1
        };
      }
    }
  });

  // Fetch notification statistics
  const { data: notificationStats, isLoading: statsLoading } = useQuery({
    queryKey: ['notification-stats'],
    queryFn: async () => {
      try {
        const response = await api.get('/user/notification-stats');
        return response.data;
      } catch (error) {
        // Fallback mock data
        return {
          total_notifications: 156,
          unread_notifications: 23,
          report_updates: 45,
          pollution_alerts: 12,
          tree_care_reminders: 28,
          community_activities: 34,
          system_updates: 8,
          emergency_alerts: 3,
          delivery_rate: 94.5,
          response_rate: 67.8
        };
      }
    }
  });

  // Mark notification as read mutation
  const markAsRead = useMutation({
    mutationFn: async (notificationId: number) => {
      return api.put(`/user/notifications/${notificationId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notification-stats'] });
      toast({
        title: "Marked as Read",
        description: "Notification has been marked as read.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark notification as read.",
        variant: "destructive",
      });
    }
  });

  // Update notification settings mutation
  const updateSettings = useMutation({
    mutationFn: async (settings: typeof notificationSettings) => {
      return api.put('/user/notification-settings', settings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-settings'] });
      setSettingsDialogOpen(false);
      toast({
        title: "Settings Updated",
        description: "Your notification preferences have been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update settings. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Test notification mutation
  const testNotification = useMutation({
    mutationFn: async (type: 'email' | 'sms' | 'push') => {
      return api.post('/user/test-notification', { type });
    },
    onSuccess: () => {
      toast({
        title: "Test Notification Sent",
        description: `Test ${type} notification has been sent successfully.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send test notification.",
        variant: "destructive",
      });
    }
  });

  const handleMarkAsRead = (notificationId: number) => {
    markAsRead.mutate(notificationId);
  };

  const handleMarkAllAsRead = () => {
    // Mark all as read logic
    notifications?.data?.forEach((notification: any) => {
      if (notification.status === 'unread') {
        handleMarkAsRead(notification.id);
      }
    });
  };

  const handleUpdateSettings = () => {
    updateSettings.mutate(notificationSettings);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'report_update': return <Activity className="w-4 h-4" />;
      case 'pollution_alert': return <AlertTriangle className="w-4 h-4" />;
      case 'tree_care_reminder': return <TreePine className="w-4 h-4" />;
      case 'community_activity': return <Users className="w-4 h-4" />;
      case 'system_update': return <Settings className="w-4 h-4" />;
      case 'emergency_alert': return <Shield className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'report_update': return 'bg-blue-100 text-blue-600';
      case 'pollution_alert': return 'bg-red-100 text-red-600';
      case 'tree_care_reminder': return 'bg-green-100 text-green-600';
      case 'community_activity': return 'bg-purple-100 text-purple-600';
      case 'system_update': return 'bg-gray-100 text-gray-600';
      case 'emergency_alert': return 'bg-red-100 text-red-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-amber-100 text-amber-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    if (diffHours > 0) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Notifications & Alerts</h2>
          <p className="text-muted-foreground">
            Manage your notifications, alerts, and communication preferences
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleMarkAllAsRead}>
            <CheckCircle className="w-4 h-4 mr-2" />
            Mark All Read
          </Button>
          <Dialog open={settingsDialogOpen} onOpenChange={setSettingsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Notification Settings</DialogTitle>
                <DialogDescription>
                  Configure how and when you receive notifications
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Notification Channels */}
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold">Notification Channels</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        <Label>Email Notifications</Label>
                      </div>
                      <Switch 
                        checked={notificationSettings.email_notifications}
                        onCheckedChange={(checked) => 
                          setNotificationSettings({...notificationSettings, email_notifications: checked})
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4" />
                        <Label>SMS Notifications</Label>
                      </div>
                      <Switch 
                        checked={notificationSettings.sms_notifications}
                        onCheckedChange={(checked) => 
                          setNotificationSettings({...notificationSettings, sms_notifications: checked})
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4" />
                        <Label>Push Notifications</Label>
                      </div>
                      <Switch 
                        checked={notificationSettings.push_notifications}
                        onCheckedChange={(checked) => 
                          setNotificationSettings({...notificationSettings, push_notifications: checked})
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold">Contact Information</h3>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label>Email Address</Label>
                      <Input
                        type="email"
                        value={notificationSettings.email_address}
                        onChange={(e) => setNotificationSettings({...notificationSettings, email_address: e.target.value})}
                        placeholder="your@email.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone Number</Label>
                      <Input
                        type="tel"
                        value={notificationSettings.phone_number}
                        onChange={(e) => setNotificationSettings({...notificationSettings, phone_number: e.target.value})}
                        placeholder="+250 123 456 789"
                      />
                    </div>
                  </div>
                </div>

                {/* Notification Types */}
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold">Notification Types</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Report Updates</Label>
                      <Switch 
                        checked={notificationSettings.report_updates}
                        onCheckedChange={(checked) => 
                          setNotificationSettings({...notificationSettings, report_updates: checked})
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Pollution Alerts</Label>
                      <Switch 
                        checked={notificationSettings.pollution_alerts}
                        onCheckedChange={(checked) => 
                          setNotificationSettings({...notificationSettings, pollution_alerts: checked})
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Tree Care Reminders</Label>
                      <Switch 
                        checked={notificationSettings.tree_care_reminders}
                        onCheckedChange={(checked) => 
                          setNotificationSettings({...notificationSettings, tree_care_reminders: checked})
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Community Activities</Label>
                      <Switch 
                        checked={notificationSettings.community_activities}
                        onCheckedChange={(checked) => 
                          setNotificationSettings({...notificationSettings, community_activities: checked})
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Emergency Alerts</Label>
                      <Switch 
                        checked={notificationSettings.emergency_alerts}
                        onCheckedChange={(checked) => 
                          setNotificationSettings({...notificationSettings, emergency_alerts: checked})
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Weekly Digest</Label>
                      <Switch 
                        checked={notificationSettings.weekly_digest}
                        onCheckedChange={(checked) => 
                          setNotificationSettings({...notificationSettings, weekly_digest: checked})
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Quiet Hours */}
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold">Quiet Hours</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Enable Quiet Hours</Label>
                      <Switch 
                        checked={notificationSettings.quiet_hours_enabled}
                        onCheckedChange={(checked) => 
                          setNotificationSettings({...notificationSettings, quiet_hours_enabled: checked})
                        }
                      />
                    </div>
                    {notificationSettings.quiet_hours_enabled && (
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Start Time</Label>
                          <Input
                            type="time"
                            value={notificationSettings.quiet_hours_start}
                            onChange={(e) => setNotificationSettings({...notificationSettings, quiet_hours_start: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>End Time</Label>
                          <Input
                            type="time"
                            value={notificationSettings.quiet_hours_end}
                            onChange={(e) => setNotificationSettings({...notificationSettings, quiet_hours_end: e.target.value})}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Test Notifications */}
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold">Test Notifications</h3>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => testNotification.mutate('email')}
                      disabled={testNotification.isPending}
                    >
                      <Mail className="w-4 h-4 mr-2" />
                      Test Email
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => testNotification.mutate('sms')}
                      disabled={testNotification.isPending}
                    >
                      <Smartphone className="w-4 h-4 mr-2" />
                      Test SMS
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => testNotification.mutate('push')}
                      disabled={testNotification.isPending}
                    >
                      <Bell className="w-4 h-4 mr-2" />
                      Test Push
                    </Button>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setSettingsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateSettings} disabled={updateSettings.isPending}>
                  {updateSettings.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Save Settings
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Notification Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Notifications</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{notificationStats?.total_notifications || 0}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unread</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{notificationStats?.unread_notifications || 0}</div>
            <p className="text-xs text-muted-foreground">Awaiting attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pollution Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{notificationStats?.pollution_alerts || 0}</div>
            <p className="text-xs text-muted-foreground">Environmental warnings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Delivery Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{notificationStats?.delivery_rate || 0}%</div>
            <p className="text-xs text-muted-foreground">Successfully delivered</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="notifications" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="alerts">Pollution Alerts</TabsTrigger>
          <TabsTrigger value="reminders">Reminders</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle>Recent Notifications</CardTitle>
                  <CardDescription>
                    View and manage your recent notifications
                  </CardDescription>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="flex gap-2">
                    <Select value={filterType} onValueChange={setFilterType}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="report_update">Report Updates</SelectItem>
                        <SelectItem value="pollution_alert">Pollution Alerts</SelectItem>
                        <SelectItem value="tree_care_reminder">Tree Care</SelectItem>
                        <SelectItem value="community_activity">Community</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="read">Read</SelectItem>
                        <SelectItem value="unread">Unread</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Input
                    placeholder="Search notifications..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-[200px]"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {notificationsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="p-4 border rounded-lg">
                      <Skeleton className="h-6 w-32 mb-2" />
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  ))}
                </div>
              ) : notifications?.data?.length === 0 ? (
                <div className="text-center py-8">
                  <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No notifications found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {notifications?.data?.map((notification: any) => (
                    <Card key={notification.id} className={`hover:shadow-md transition-shadow ${
                      notification.status === 'unread' ? 'border-blue-200 bg-blue-50' : ''
                    }`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <div className={`p-2 rounded-lg ${getNotificationColor(notification.type)}`}>
                                {getNotificationIcon(notification.type)}
                              </div>
                              <div className="flex-1">
                                <h3 className="font-semibold">{notification.title}</h3>
                                <p className="text-sm text-muted-foreground">{notification.message}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              {notification.status === 'unread' && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              )}
                              <Badge className={getPriorityColor(notification.priority)}>
                                {notification.priority}
                              </Badge>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {notification.status === 'unread' && (
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleMarkAsRead(notification.id)}
                                disabled={markAsRead.isPending}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            )}
                            <Button variant="outline" size="sm">
                              View Details
                            </Button>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>{formatTimeAgo(notification.created_at)}</span>
                          {notification.metadata?.location && (
                            <>
                              <span>•</span>
                              <MapPin className="w-4 h-4" />
                              <span>{notification.metadata.location}</span>
                            </>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pollution Alerts Tab */}
        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Pollution Alerts
              </CardTitle>
              <CardDescription>
                Environmental warnings and pollution notifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    id: 1,
                    type: "air_quality",
                    title: "Unhealthy Air Quality Alert",
                    message: "PM2.5 levels have exceeded safe limits. Avoid prolonged outdoor activities.",
                    severity: "high",
                    location: "Kigali Central",
                    time: "30 minutes ago",
                    aqi: 165,
                    pollutant: "PM2.5"
                  },
                  {
                    id: 2,
                    type: "water_pollution",
                    title: "Water Quality Warning",
                    message: "Contaminants detected in nearby water source. Avoid contact until further notice.",
                    severity: "medium",
                    location: "Kigali River",
                    time: "2 hours ago",
                    contaminant: "E. Coli"
                  },
                  {
                    id: 3,
                    type: "noise_pollution",
                    title: "High Noise Levels",
                    message: "Construction noise exceeding permissible levels reported in your area.",
                    severity: "low",
                    location: "Industrial Zone",
                    time: "5 hours ago",
                    decibels: 85
                  }
                ].map((alert) => (
                  <Card key={alert.id} className={`border-l-4 ${
                    alert.severity === 'high' ? 'border-l-red-500' :
                    alert.severity === 'medium' ? 'border-l-amber-500' :
                    'border-l-blue-500'
                  }`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <AlertTriangle className={`w-5 h-5 ${
                              alert.severity === 'high' ? 'text-red-500' :
                              alert.severity === 'medium' ? 'text-amber-500' :
                              'text-blue-500'
                            }`} />
                            <h3 className="font-semibold">{alert.title}</h3>
                            <Badge className={getPriorityColor(alert.severity)}>
                              {alert.severity}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{alert.message}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              <span>{alert.location}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>{alert.time}</span>
                            </div>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reminders Tab */}
        <TabsContent value="reminders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Care Reminders
              </CardTitle>
              <CardDescription>
                Scheduled reminders for tree care and environmental activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    id: 1,
                    type: "tree_watering",
                    title: "Water Your Trees",
                    message: "Your Oak tree needs watering. Last watered 3 days ago.",
                    due_date: "Today, 6:00 PM",
                    priority: "medium",
                    tree_count: 2,
                    location: "Home Garden"
                  },
                  {
                    id: 2,
                    type: "tree_fertilizing",
                    title: "Monthly Fertilization",
                    message: "Time to fertilize your trees for optimal growth.",
                    due_date: "Tomorrow, 9:00 AM",
                    priority: "low",
                    tree_count: 5,
                    location: "Community Garden"
                  },
                  {
                    id: 3,
                    type: "pest_check",
                    title: "Pest Inspection",
                    message: "Check your trees for signs of pests or disease.",
                    due_date: "This Weekend",
                    priority: "medium",
                    tree_count: 8,
                    location: "City Park"
                  }
                ].map((reminder) => (
                  <Card key={reminder.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <TreePine className="w-5 h-5 text-green-500" />
                            <h3 className="font-semibold">{reminder.title}</h3>
                            <Badge className={getPriorityColor(reminder.priority)}>
                              {reminder.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{reminder.message}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              <span>{reminder.due_date}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              <span>{reminder.location}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <TreePine className="w-4 h-4" />
                              <span>{reminder.tree_count} trees</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Complete
                          </Button>
                          <Button variant="outline" size="sm">
                            Snooze
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Notification Types Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Notification Types
                </CardTitle>
                <CardDescription>
                  Distribution of notifications by type
                </CardDescription>
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <Skeleton className="h-32" />
                ) : (
                  <div className="space-y-3">
                    {[
                      { type: 'Report Updates', count: notificationStats?.report_updates || 0, color: 'bg-blue-500' },
                      { type: 'Pollution Alerts', count: notificationStats?.pollution_alerts || 0, color: 'bg-red-500' },
                      { type: 'Tree Care', count: notificationStats?.tree_care_reminders || 0, color: 'bg-green-500' },
                      { type: 'Community', count: notificationStats?.community_activities || 0, color: 'bg-purple-500' },
                      { type: 'Emergency', count: notificationStats?.emergency_alerts || 0, color: 'bg-red-600' }
                    ].map((item) => (
                      <div key={item.type} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                          <span className="text-sm font-medium">{item.type}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold">{item.count}</span>
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-full ${item.color} rounded-full`}
                              style={{ width: `${(item.count / (notificationStats?.total_notifications || 1)) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Delivery Statistics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Delivery Statistics
                </CardTitle>
                <CardDescription>
                  Notification delivery and engagement metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <Skeleton className="h-32" />
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Delivery Rate</span>
                        <span className="font-medium">{notificationStats?.delivery_rate || 0}%</span>
                      </div>
                      <Progress value={notificationStats?.delivery_rate || 0} />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Response Rate</span>
                        <span className="font-medium">{notificationStats?.response_rate || 0}%</span>
                      </div>
                      <Progress value={notificationStats?.response_rate || 0} />
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-xl font-bold text-green-600">
                          {Math.round(((notificationStats?.delivery_rate || 0) / 100) * (notificationStats?.total_notifications || 0))}
                        </div>
                        <p className="text-xs text-muted-foreground">Delivered</p>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-xl font-bold text-blue-600">
                          {Math.round(((notificationStats?.response_rate || 0) / 100) * (notificationStats?.total_notifications || 0))}
                        </div>
                        <p className="text-xs text-muted-foreground">Responded</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default NotificationsAlerts;
