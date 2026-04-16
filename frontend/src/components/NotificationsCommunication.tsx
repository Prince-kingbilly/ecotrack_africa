import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { 
  Bell, 
  Send, 
  Settings, 
  Megaphone, 
  Users, 
  Mail,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Eye,
  Edit,
  Trash2,
  Plus,
  BarChart3,
  Target,
  Zap,
  MessageSquare,
  Radio,
  Loader2
} from "lucide-react";
import api from "@/lib/api";

const NotificationsCommunication = () => {
  const queryClient = useQueryClient();
  const [selectedType, setSelectedType] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [campaignStatus, setCampaignStatus] = useState("all");
  const [sendDialogOpen, setSendDialogOpen] = useState(false);
  const [campaignDialogOpen, setCampaignDialogOpen] = useState(false);
  const [alertDialogOpen, setAlertDialogOpen] = useState(false);

  // Fetch notifications
  const { data: notifications, isLoading: notificationsLoading } = useQuery({
    queryKey: ['notifications', selectedType, selectedStatus],
    queryFn: async () => {
      const response = await api.get('/admin/notifications', {
        params: {
          type: selectedType !== 'all' ? selectedType : undefined,
          status: selectedStatus !== 'all' ? selectedStatus : undefined,
          limit: 50
        }
      });
      return response.data;
    }
  });

  // Fetch campaigns
  const { data: campaigns, isLoading: campaignsLoading } = useQuery({
    queryKey: ['campaigns', campaignStatus],
    queryFn: async () => {
      const response = await api.get('/admin/campaigns', {
        params: {
          status: campaignStatus !== 'all' ? campaignStatus : undefined,
          limit: 50
        }
      });
      return response.data;
    }
  });

  // Fetch alert configurations
  const { data: alertConfigs, isLoading: alertsLoading } = useQuery({
    queryKey: ['alert-configurations'],
    queryFn: async () => {
      const response = await api.get('/admin/alerts/configurations');
      return response.data;
    }
  });

  // Send notification mutation
  const sendNotification = useMutation({
    mutationFn: async (notificationData: any) => {
      return api.post('/admin/notifications/send', notificationData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      setSendDialogOpen(false);
      toast({
        title: "Notification Sent",
        description: "Your notification has been sent successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send notification. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Create campaign mutation
  const createCampaign = useMutation({
    mutationFn: async (campaignData: any) => {
      return api.post('/admin/campaigns', campaignData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      setCampaignDialogOpen(false);
      toast({
        title: "Campaign Created",
        description: "Your campaign has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create campaign. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Update alert configuration mutation
  const updateAlertConfig = useMutation({
    mutationFn: async (configData: any) => {
      return api.post('/admin/alerts/configurations', configData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alert-configurations'] });
      setAlertDialogOpen(false);
      toast({
        title: "Alert Configuration Updated",
        description: "Alert settings have been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update alert configuration. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Launch campaign mutation
  const launchCampaign = useMutation({
    mutationFn: async (campaignId: number) => {
      return api.post(`/admin/campaigns/${campaignId}/launch`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast({
        title: "Campaign Launched",
        description: "Your campaign has been launched successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to launch campaign. Please try again.",
        variant: "destructive",
      });
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent': return 'bg-green-100 text-green-800';
      case 'delivered': return 'bg-blue-100 text-blue-800';
      case 'opened': return 'bg-purple-100 text-purple-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'scheduled': return 'bg-amber-100 text-amber-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'active': return 'bg-emerald-100 text-emerald-800';
      case 'completed': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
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

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'email': return <Mail className="w-4 h-4" />;
      case 'sms': return <MessageSquare className="w-4 h-4" />;
      case 'push': return <Bell className="w-4 h-4" />;
      case 'broadcast': return <Radio className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Notifications & Communication</h2>
          <p className="text-muted-foreground">
            Send notifications, configure alerts, and manage broadcast campaigns
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={sendDialogOpen} onOpenChange={setSendDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Send className="w-4 h-4" />
                Send Notification
              </Button>
            </DialogTrigger>
            <SendNotificationDialog 
              onSend={sendNotification.mutate}
              isSending={sendNotification.isPending}
            />
          </Dialog>
          
          <Dialog open={campaignDialogOpen} onOpenChange={setCampaignDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Megaphone className="w-4 h-4" />
                Create Campaign
              </Button>
            </DialogTrigger>
            <CreateCampaignDialog 
              onCreate={createCampaign.mutate}
              isCreating={createCampaign.isPending}
            />
          </Dialog>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sent</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {notifications?.data?.reduce((sum: number, n: any) => sum + (n.sent_count || 0), 0) || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Notifications sent
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Rate</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {notifications?.data?.length > 0 
                ? `${(
                    (notifications.data.reduce((sum: number, n: any) => sum + (n.open_count || 0), 0) / 
                    notifications.data.reduce((sum: number, n: any) => sum + (n.sent_count || 0), 0)
                  ) * 100).toFixed(1)}%`
                : '0%'}
            </div>
            <p className="text-xs text-muted-foreground">
              Average open rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <Megaphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {campaigns?.data?.filter((c: any) => c.status === 'active').length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Running campaigns
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alert Configs</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {alertConfigs?.data?.filter((a: any) => a.is_active).length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Active alerts
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="notifications" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="notifications">Send Notifications</TabsTrigger>
          <TabsTrigger value="campaigns">Broadcast Campaigns</TabsTrigger>
          <TabsTrigger value="alerts">Configure Alerts</TabsTrigger>
        </TabsList>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Notification History</CardTitle>
                  <CardDescription>
                    View and manage sent notifications
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="sms">SMS</SelectItem>
                      <SelectItem value="push">Push</SelectItem>
                      <SelectItem value="broadcast">Broadcast</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="sent">Sent</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="opened">Opened</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Audience</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Performance</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {notificationsLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-20 rounded-md" /></TableCell>
                      </TableRow>
                    ))
                  ) : notifications?.data?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No notifications found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    notifications?.data?.map((notification: any) => (
                      <TableRow key={notification.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{notification.title}</p>
                            <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                              {notification.message}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getTypeIcon(notification.type)}
                            <span className="capitalize">{notification.type}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getPriorityColor(notification.priority)}>
                            {notification.priority}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{notification.target_audience}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(notification.status)}>
                            {notification.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{notification.sent_count || 0} sent</div>
                            <div className="text-muted-foreground">{notification.open_count || 0} opened</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-muted-foreground">
                            {new Date(notification.created_at).toLocaleDateString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Campaigns Tab */}
        <TabsContent value="campaigns" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Broadcast Campaigns</CardTitle>
                  <CardDescription>
                    Manage multi-message communication campaigns
                  </CardDescription>
                </div>
                <Select value={campaignStatus} onValueChange={setCampaignStatus}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="paused">Paused</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Campaign Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Audience</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Messages</TableHead>
                    <TableHead>Performance</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {campaignsLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-20 rounded-md" /></TableCell>
                      </TableRow>
                    ))
                  ) : campaigns?.data?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        <Megaphone className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No campaigns found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    campaigns?.data?.map((campaign: any) => (
                      <TableRow key={campaign.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{campaign.name}</p>
                            <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                              {campaign.description}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{campaign.type}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{campaign.target_audience}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(campaign.status)}>
                            {campaign.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{campaign.message_count || 0} messages</div>
                            <div className="text-muted-foreground">{campaign.sent_count || 0} sent</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{campaign.open_count || 0} opened</div>
                            <div className="text-muted-foreground">{campaign.click_count || 0} clicked</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-muted-foreground">
                            {new Date(campaign.created_at).toLocaleDateString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {campaign.status === 'draft' && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => launchCampaign.mutate(campaign.id)}
                                disabled={launchCampaign.isPending}
                              >
                                {launchCampaign.isPending ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Send className="w-4 h-4" />
                                )}
                              </Button>
                            )}
                            <Button variant="outline" size="sm">
                              <BarChart3 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Alert Configurations</CardTitle>
                  <CardDescription>
                    Configure automated alerts and notifications
                  </CardDescription>
                </div>
                <Dialog open={alertDialogOpen} onOpenChange={setAlertDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="gap-2">
                      <Plus className="w-4 h-4" />
                      Configure Alert
                    </Button>
                  </DialogTrigger>
                  <ConfigureAlertDialog 
                    onSave={updateAlertConfig.mutate}
                    isSaving={updateAlertConfig.isPending}
                  />
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alertsLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <Skeleton className="h-6 w-32 mb-2" />
                        <Skeleton className="h-4 w-48 mb-4" />
                        <Skeleton className="h-8 w-16" />
                      </CardContent>
                    </Card>
                  ))
                ) : alertConfigs?.data?.length === 0 ? (
                  <div className="text-center py-8">
                    <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No alert configurations found</p>
                  </div>
                ) : (
                  alertConfigs?.data?.map((alert: any) => (
                    <Card key={alert.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">{alert.alert_type}</h3>
                              <Badge className={alert.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                                {alert.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Trigger: {alert.trigger_condition} when {alert.threshold_value}
                            </p>
                            <div className="flex items-center gap-2 text-sm">
                              <span>Channels:</span>
                              {JSON.parse(alert.notification_channels || '[]').map((channel: string, index: number) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {channel}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={alert.is_active}
                              onCheckedChange={(checked) => 
                                updateAlertConfig.mutate({
                                  ...alert,
                                  is_active: checked,
                                  notification_channels: JSON.parse(alert.notification_channels || '[]')
                                })
                              }
                              disabled={updateAlertConfig.isPending}
                            />
                            <Button variant="outline" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Send Notification Dialog Component
const SendNotificationDialog = ({ onSend, isSending }: any) => {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState("email");
  const [priority, setPriority] = useState("medium");
  const [targetAudience, setTargetAudience] = useState("all_users");
  const [scheduledAt, setScheduledAt] = useState("");

  const handleSend = () => {
    if (!title || !message) return;
    
    onSend({
      title,
      message,
      type,
      priority,
      target_audience: targetAudience,
      scheduled_at: scheduledAt || null
    });
  };

  return (
    <DialogContent className="sm:max-w-[500px]">
      <DialogHeader>
        <DialogTitle>Send Notification</DialogTitle>
        <DialogDescription>
          Create and send a notification to your users
        </DialogDescription>
      </DialogHeader>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Title</Label>
          <Input
            placeholder="Enter notification title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Message</Label>
          <Textarea
            placeholder="Enter notification message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="sms">SMS</SelectItem>
                <SelectItem value="push">Push Notification</SelectItem>
                <SelectItem value="broadcast">Broadcast</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Priority</Label>
            <Select value={priority} onValueChange={setPriority}>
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
          <Label>Target Audience</Label>
          <Select value={targetAudience} onValueChange={setTargetAudience}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all_users">All Users</SelectItem>
              <SelectItem value="authorities">Authorities Only</SelectItem>
              <SelectItem value="specific">Specific Users</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Schedule (Optional)</Label>
          <Input
            type="datetime-local"
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
          />
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={() => {}}>
          Cancel
        </Button>
        <Button onClick={handleSend} disabled={!title || !message || isSending}>
          {isSending ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : null}
          Send Notification
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};

// Create Campaign Dialog Component
const CreateCampaignDialog = ({ onCreate, isCreating }: any) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("email");
  const [targetAudience, setTargetAudience] = useState("all_users");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [messages, setMessages] = useState([{ subject: "", content: "", send_at: "", order_index: 0 }]);

  const addMessage = () => {
    setMessages([...messages, { subject: "", content: "", send_at: "", order_index: messages.length }]);
  };

  const updateMessage = (index: number, field: string, value: string) => {
    const updated = [...messages];
    updated[index] = { ...updated[index], [field]: value };
    setMessages(updated);
  };

  const handleCreate = () => {
    if (!name || !description) return;
    
    onCreate({
      name,
      description,
      type,
      target_audience: targetAudience,
      start_date: startDate,
      end_date: endDate,
      messages: messages.filter(m => m.subject && m.content)
    });
  };

  return (
    <DialogContent className="sm:max-w-[600px]">
      <DialogHeader>
        <DialogTitle>Create Campaign</DialogTitle>
        <DialogDescription>
          Create a multi-message broadcast campaign
        </DialogDescription>
      </DialogHeader>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Campaign Name</Label>
          <Input
            placeholder="Enter campaign name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Description</Label>
          <Textarea
            placeholder="Enter campaign description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="email">Email Series</SelectItem>
                <SelectItem value="sms">SMS Campaign</SelectItem>
                <SelectItem value="mixed">Mixed Media</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Audience</Label>
            <Select value={targetAudience} onValueChange={setTargetAudience}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all_users">All Users</SelectItem>
                <SelectItem value="authorities">Authorities</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Duration</Label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="date"
                placeholder="Start"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <Input
                type="date"
                placeholder="End"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Campaign Messages</Label>
            <Button variant="outline" size="sm" onClick={addMessage}>
              <Plus className="w-4 h-4 mr-2" />
              Add Message
            </Button>
          </div>
          
          {messages.map((message, index) => (
            <Card key={index}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Message {index + 1}</span>
                  {messages.length > 1 && (
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setMessages(messages.filter((_, i) => i !== index))}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    placeholder="Subject"
                    value={message.subject}
                    onChange={(e) => updateMessage(index, 'subject', e.target.value)}
                  />
                  <Input
                    type="datetime-local"
                    placeholder="Send at"
                    value={message.send_at}
                    onChange={(e) => updateMessage(index, 'send_at', e.target.value)}
                  />
                </div>
                
                <Textarea
                  placeholder="Message content"
                  value={message.content}
                  onChange={(e) => updateMessage(index, 'content', e.target.value)}
                  rows={3}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={() => {}}>
          Cancel
        </Button>
        <Button onClick={handleCreate} disabled={!name || !description || isCreating}>
          {isCreating ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : null}
          Create Campaign
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};

// Configure Alert Dialog Component
const ConfigureAlertDialog = ({ onSave, isSaving }: any) => {
  const [alertType, setAlertType] = useState("critical_reports");
  const [triggerCondition, setTriggerCondition] = useState("count_exceeds");
  const [thresholdValue, setThresholdValue] = useState("10");
  const [notificationChannels, setNotificationChannels] = useState(["email"]);
  const [isActive, setIsActive] = useState(true);

  const handleChannelToggle = (channel: string) => {
    if (notificationChannels.includes(channel)) {
      setNotificationChannels(notificationChannels.filter(c => c !== channel));
    } else {
      setNotificationChannels([...notificationChannels, channel]);
    }
  };

  const handleSave = () => {
    onSave({
      alert_type: alertType,
      trigger_condition: triggerCondition,
      threshold_value: thresholdValue,
      notification_channels: notificationChannels,
      is_active: isActive
    });
  };

  return (
    <DialogContent className="sm:max-w-[500px]">
      <DialogHeader>
        <DialogTitle>Configure Alert</DialogTitle>
        <DialogDescription>
          Set up automated alerts for system events
        </DialogDescription>
      </DialogHeader>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Alert Type</Label>
          <Select value={alertType} onValueChange={setAlertType}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="critical_reports">Critical Reports</SelectItem>
              <SelectItem value="system_health">System Health</SelectItem>
              <SelectItem value="user_activity">User Activity</SelectItem>
              <SelectItem value="performance">Performance Issues</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Trigger Condition</Label>
            <Select value={triggerCondition} onValueChange={setTriggerCondition}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="count_exceeds">Count Exceeds</SelectItem>
                <SelectItem value="rate_above">Rate Above</SelectItem>
                <SelectItem value="status_changes">Status Changes</SelectItem>
                <SelectItem value="time_elapsed">Time Elapsed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Threshold Value</Label>
            <Input
              placeholder="Enter threshold"
              value={thresholdValue}
              onChange={(e) => setThresholdValue(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Notification Channels</Label>
          <div className="space-y-2">
            {['email', 'sms', 'push', 'webhook'].map((channel) => (
              <div key={channel} className="flex items-center space-x-2">
                <Checkbox
                  id={channel}
                  checked={notificationChannels.includes(channel)}
                  onCheckedChange={() => handleChannelToggle(channel)}
                />
                <Label htmlFor={channel} className="capitalize">
                  {channel}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id="active"
            checked={isActive}
            onCheckedChange={setIsActive}
          />
          <Label htmlFor="active">Enable this alert</Label>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={() => {}}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : null}
          Save Configuration
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};

export default NotificationsCommunication;
