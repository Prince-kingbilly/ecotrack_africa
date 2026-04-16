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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { 
  Settings, 
  HardDrive, 
  Activity, 
  Key, 
  Database,
  Upload,
  Download,
  Trash2,
  RefreshCw,
  Zap,
  Cpu,
  MemoryStick,
  Wifi,
  Server,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  FileText,
  Archive,
  Rocket,
  Loader2,
  Eye,
  Edit,
  Plus
} from "lucide-react";
import api from "@/lib/api";

const SystemConfigurationMaintenance = () => {
  const queryClient = useQueryClient();
  const [selectedType, setSelectedType] = useState("all");
  const [selectedLogLevel, setSelectedLogLevel] = useState("all");
  const [performanceTimeframe, setPerformanceTimeframe] = useState("24");
  const [apiDialogOpen, setApiDialogOpen] = useState(false);
  const [backupDialogOpen, setBackupDialogOpen] = useState(false);

  // Fetch media uploads
  const { data: mediaUploads, isLoading: mediaLoading } = useQuery({
    queryKey: ['media-uploads', selectedType],
    queryFn: async () => {
      const response = await api.get('/admin/media/uploads', {
        params: {
          type: selectedType !== 'all' ? selectedType : undefined,
          limit: 50
        }
      });
      return response.data;
    }
  });

  // Fetch system performance
  const { data: performance, isLoading: performanceLoading } = useQuery({
    queryKey: ['system-performance', performanceTimeframe],
    queryFn: async () => {
      const response = await api.get('/admin/system/performance', {
        params: { timeframe: performanceTimeframe }
      });
      return response.data;
    },
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Fetch API configurations
  const { data: apiConfigs, isLoading: apiConfigsLoading } = useQuery({
    queryKey: ['api-configurations'],
    queryFn: async () => {
      const response = await api.get('/admin/system/api-configs');
      return response.data;
    }
  });

  // Fetch backups
  const { data: backups, isLoading: backupsLoading } = useQuery({
    queryKey: ['system-backups'],
    queryFn: async () => {
      const response = await api.get('/admin/system/backups');
      return response.data;
    }
  });

  // Fetch system updates
  const { data: updates, isLoading: updatesLoading } = useQuery({
    queryKey: ['system-updates'],
    queryFn: async () => {
      const response = await api.get('/admin/system/updates');
      return response.data;
    }
  });

  // Fetch system logs
  const { data: systemLogs, isLoading: logsLoading } = useQuery({
    queryKey: ['system-logs', selectedLogLevel],
    queryFn: async () => {
      const response = await api.get('/admin/system/logs', {
        params: {
          level: selectedLogLevel !== 'all' ? selectedLogLevel : undefined,
          limit: 100
        }
      });
      return response.data;
    }
  });

  // Delete media mutation
  const deleteMedia = useMutation({
    mutationFn: async (id: number) => {
      return api.delete(`/admin/media/uploads/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media-uploads'] });
      toast({
        title: "File Deleted",
        description: "Media file has been deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete file. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Update API config mutation
  const updateApiConfig = useMutation({
    mutationFn: async (configData: any) => {
      return api.post('/admin/system/api-configs', configData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-configurations'] });
      setApiDialogOpen(false);
      toast({
        title: "API Configuration Updated",
        description: "API configuration has been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update API configuration. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Create backup mutation
  const createBackup = useMutation({
    mutationFn: async (backupData: any) => {
      return api.post('/admin/system/backups', backupData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-backups'] });
      setBackupDialogOpen(false);
      toast({
        title: "Backup Configuration Created",
        description: "Backup configuration has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create backup configuration. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Run backup mutation
  const runBackup = useMutation({
    mutationFn: async (id: number) => {
      return api.post(`/admin/system/backups/${id}/run`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-backups'] });
      toast({
        title: "Backup Started",
        description: "Backup process has been initiated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start backup. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Apply update mutation
  const applyUpdate = useMutation({
    mutationFn: async (id: number) => {
      return api.post(`/admin/system/updates/${id}/apply`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-updates'] });
      toast({
        title: "Update Started",
        description: "System update process has been initiated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start update. Please try again.",
        variant: "destructive",
      });
    }
  });

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'active': return 'bg-emerald-100 text-emerald-800';
      case 'applying': return 'bg-amber-100 text-amber-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'error': return 'bg-red-100 text-red-800';
      case 'warn': return 'bg-amber-100 text-amber-800';
      case 'info': return 'bg-blue-100 text-blue-800';
      case 'debug': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPerformanceColor = (value: number, thresholds: { good: number, warning: number }) => {
    if (value <= thresholds.good) return 'text-green-600';
    if (value <= thresholds.warning) return 'text-amber-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">System Configuration & Maintenance</h2>
          <p className="text-muted-foreground">
            Manage media uploads, monitor performance, configure APIs, and handle backups
          </p>
        </div>
      </div>

      {/* System Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatBytes(mediaUploads?.storageStats?.reduce((sum: number, stat: any) => sum + (stat.total_size || 0), 0) || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              {mediaUploads?.total || 0} files uploaded
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CPU Usage</CardTitle>
            <Cpu className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getPerformanceColor(performance?.system?.cpu_usage || 0, { good: 50, warning: 80 })}`}>
              {(performance?.system?.cpu_usage || 0).toFixed(1)}%
            </div>
            <Progress value={performance?.system?.cpu_usage || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
            <MemoryStick className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getPerformanceColor(performance?.system?.memory_usage || 0, { good: 60, warning: 85 })}`}>
              {(performance?.system?.memory_usage || 0).toFixed(1)}%
            </div>
            <Progress value={performance?.system?.memory_usage || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {performance?.activeUsers || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Currently online
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="media" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="media">Media Uploads</TabsTrigger>
          <TabsTrigger value="performance">System Performance</TabsTrigger>
          <TabsTrigger value="apis">API Configuration</TabsTrigger>
          <TabsTrigger value="maintenance">Backups & Updates</TabsTrigger>
        </TabsList>

        {/* Media Uploads Tab */}
        <TabsContent value="media" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Media Management</CardTitle>
                  <CardDescription>
                    Manage uploaded files and storage usage
                  </CardDescription>
                </div>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="File type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="image">Images</SelectItem>
                    <SelectItem value="video">Videos</SelectItem>
                    <SelectItem value="document">Documents</SelectItem>
                    <SelectItem value="audio">Audio</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>File Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Uploaded By</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mediaLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-20 rounded-md" /></TableCell>
                      </TableRow>
                    ))
                  ) : mediaUploads?.data?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No media files found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    mediaUploads?.data?.map((file: any) => (
                      <TableRow key={file.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            <span className="font-medium">{file.original_name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{file.type}</Badge>
                        </TableCell>
                        <TableCell>{formatBytes(file.size)}</TableCell>
                        <TableCell>{file.uploaded_by}</TableCell>
                        <TableCell>
                          <div className="text-sm text-muted-foreground">
                            {new Date(file.created_at).toLocaleDateString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => deleteMedia.mutate(file.id)}
                              disabled={deleteMedia.isPending}
                            >
                              <Trash2 className="w-4 h-4" />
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

        {/* System Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Database className="w-5 h-5" />
                    Database Performance
                  </CardTitle>
                  <Select value={performanceTimeframe} onValueChange={setPerformanceTimeframe}>
                    <SelectTrigger className="w-[120px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Hour</SelectItem>
                      <SelectItem value="24">24 Hours</SelectItem>
                      <SelectItem value="168">7 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {performanceLoading ? (
                  <Skeleton className="h-32" />
                ) : (
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Total Queries</span>
                      <span className="font-medium">{performance?.database?.total_queries || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Slow Query Rate</span>
                      <span className={`font-medium ${getPerformanceColor(performance?.database?.slow_query_rate || 0, { good: 5, warning: 15 })}`}>
                        {(performance?.database?.slow_query_rate || 0).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Max Execution Time</span>
                      <span className="font-medium">{(performance?.database?.max_execution_time || 0).toFixed(0)}ms</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wifi className="w-5 h-5" />
                  API Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                {performanceLoading ? (
                  <Skeleton className="h-32" />
                ) : (
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Total Requests</span>
                      <span className="font-medium">{performance?.api?.total_requests || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avg Response Time</span>
                      <span className={`font-medium ${getPerformanceColor(performance?.api?.avg_response_time || 0, { good: 200, warning: 500 })}`}>
                        {(performance?.api?.avg_response_time || 0).toFixed(0)}ms
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Error Rate</span>
                      <span className={`font-medium ${getPerformanceColor(performance?.api?.error_rate || 0, { good: 1, warning: 5 })}`}>
                        {(performance?.api?.error_rate || 0).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="w-5 h-5" />
                System Resources
              </CardTitle>
            </CardHeader>
            <CardContent>
              {performanceLoading ? (
                <Skeleton className="h-48" />
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium">CPU Usage</span>
                        <span className="text-sm">{(performance?.system?.cpu_usage || 0).toFixed(1)}%</span>
                      </div>
                      <Progress value={performance?.system?.cpu_usage || 0} />
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium">Memory Usage</span>
                        <span className="text-sm">{(performance?.system?.memory_usage || 0).toFixed(1)}%</span>
                      </div>
                      <Progress value={performance?.system?.memory_usage || 0} />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium">Disk Usage</span>
                        <span className="text-sm">{(performance?.system?.disk_usage || 0).toFixed(1)}%</span>
                      </div>
                      <Progress value={performance?.system?.disk_usage || 0} />
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Network In:</span>
                        <div className="font-medium">{(performance?.system?.network_in || 0).toFixed(1)} MB/s</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Network Out:</span>
                        <div className="font-medium">{(performance?.system?.network_out || 0).toFixed(1)} MB/s</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Configuration Tab */}
        <TabsContent value="apis" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>API Configurations</CardTitle>
                  <CardDescription>
                    Manage external API integrations and settings
                  </CardDescription>
                </div>
                <Dialog open={apiDialogOpen} onOpenChange={setApiDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="gap-2">
                      <Plus className="w-4 h-4" />
                      Configure API
                    </Button>
                  </DialogTrigger>
                  <ConfigureApiDialog 
                    onSave={updateApiConfig.mutate}
                    isSaving={updateApiConfig.isPending}
                  />
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {apiConfigsLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <Skeleton className="h-6 w-32 mb-2" />
                        <Skeleton className="h-4 w-48 mb-4" />
                        <Skeleton className="h-8 w-16" />
                      </CardContent>
                    </Card>
                  ))
                ) : apiConfigs?.data?.length === 0 ? (
                  <div className="text-center py-8">
                    <Key className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No API configurations found</p>
                  </div>
                ) : (
                  apiConfigs?.data?.map((config: any) => (
                    <Card key={config.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium">{config.api_name}</h3>
                              <Badge className={config.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                                {config.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {config.endpoint_url}
                            </p>
                            <div className="flex items-center gap-4 text-sm">
                              <span>Rate Limit: {config.rate_limit}/min</span>
                              <span>Timeout: {config.timeout}ms</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Switch
                              checked={config.is_active}
                              onCheckedChange={(checked) => 
                                updateApiConfig.mutate({
                                  ...config,
                                  is_active: checked
                                })
                              }
                              disabled={updateApiConfig.isPending}
                            />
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

        {/* Backups & Updates Tab */}
        <TabsContent value="maintenance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Archive className="w-5 h-5" />
                    Backup Configurations
                  </CardTitle>
                  <Dialog open={backupDialogOpen} onOpenChange={setBackupDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Backup
                      </Button>
                    </DialogTrigger>
                    <CreateBackupDialog 
                      onCreate={createBackup.mutate}
                      isCreating={createBackup.isPending}
                    />
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {backupsLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="p-3 border rounded-lg">
                        <Skeleton className="h-5 w-24 mb-2" />
                        <Skeleton className="h-4 w-32 mb-2" />
                        <Skeleton className="h-6 w-20" />
                      </div>
                    ))
                  ) : backups?.data?.length === 0 ? (
                    <p className="text-center text-muted-foreground py-4">No backup configurations found</p>
                  ) : (
                    backups?.data?.map((backup: any) => (
                      <div key={backup.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{backup.backup_name}</h4>
                          <Badge className={getStatusColor(backup.status)}>
                            {backup.status}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground space-y-1">
                          <div>Type: {backup.backup_type} • Frequency: {backup.frequency}</div>
                          <div>Retention: {backup.retention_days} days</div>
                          {backup.last_run_at && (
                            <div>Last run: {new Date(backup.last_run_at).toLocaleDateString()}</div>
                          )}
                        </div>
                        <div className="flex gap-2 mt-3">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => runBackup.mutate(backup.id)}
                            disabled={backup.status === 'running' || runBackup.isPending}
                          >
                            {backup.status === 'running' ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <RefreshCw className="w-4 h-4" />
                            )}
                            Run Now
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Rocket className="w-5 h-5" />
                  System Updates
                </CardTitle>
              </CardHeader>
              <CardContent>
                {updatesLoading ? (
                  <Skeleton className="h-32" />
                ) : (
                  <div className="space-y-4">
                    <div className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">Current Version</h4>
                        <Badge variant="outline">{updates?.current?.environment}</Badge>
                      </div>
                      <div className="text-sm">
                        <div>Version: {updates?.current?.version}</div>
                        <div>Build: {updates?.current?.build}</div>
                      </div>
                    </div>
                    
                    {updates?.available?.map((update: any) => (
                      <div key={update.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">Version {update.version}</h4>
                          <Badge className={getStatusColor(update.status)}>
                            {update.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {update.release_notes}
                        </p>
                        <div className="text-xs text-muted-foreground mb-3">
                          Type: {update.update_type} • Released: {new Date(update.released_at).toLocaleDateString()}
                        </div>
                        {update.status === 'available' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => applyUpdate.mutate(update.id)}
                            disabled={applyUpdate.isPending}
                          >
                            {applyUpdate.isPending ? (
                              <Loader2 className="w-4 h-4 animate-spin mr-2" />
                            ) : (
                              <Rocket className="w-4 h-4 mr-2" />
                            )}
                            Apply Update
                          </Button>
                        )}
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
                <FileText className="w-5 h-5" />
                System Logs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <Select value={selectedLogLevel} onValueChange={setSelectedLogLevel}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Log level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    <SelectItem value="error">Error</SelectItem>
                    <SelectItem value="warn">Warning</SelectItem>
                    <SelectItem value="info">Info</SelectItem>
                    <SelectItem value="debug">Debug</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {logsLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="p-2 border rounded">
                      <Skeleton className="h-4 w-16 mb-1" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  ))
                ) : systemLogs?.data?.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">No logs found</p>
                ) : (
                  systemLogs?.data?.map((log: any) => (
                    <div key={log.id} className="p-2 border rounded text-sm">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={getLogLevelColor(log.level)}>
                          {log.level}
                        </Badge>
                        <span className="text-muted-foreground">
                          {new Date(log.created_at).toLocaleString()}
                        </span>
                        <span className="text-muted-foreground">• {log.source}</span>
                      </div>
                      <p className="text-muted-foreground">{log.message}</p>
                    </div>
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

// Configure API Dialog Component
const ConfigureApiDialog = ({ onSave, isSaving }: any) => {
  const [apiName, setApiName] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [endpointUrl, setEndpointUrl] = useState("");
  const [rateLimit, setRateLimit] = useState("100");
  const [timeout, setTimeout] = useState("5000");
  const [isActive, setIsActive] = useState(true);

  const handleSave = () => {
    if (!apiName || !apiKey || !endpointUrl) return;
    
    onSave({
      api_name: apiName,
      api_key: apiKey,
      endpoint_url: endpointUrl,
      rate_limit: parseInt(rateLimit),
      timeout: parseInt(timeout),
      is_active: isActive
    });
  };

  return (
    <DialogContent className="sm:max-w-[500px]">
      <DialogHeader>
        <DialogTitle>Configure API</DialogTitle>
        <DialogDescription>
          Add or update external API configuration
        </DialogDescription>
      </DialogHeader>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>API Name</Label>
          <Input
            placeholder="Enter API name"
            value={apiName}
            onChange={(e) => setApiName(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>API Key</Label>
          <Input
            type="password"
            placeholder="Enter API key"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Endpoint URL</Label>
          <Input
            placeholder="https://api.example.com"
            value={endpointUrl}
            onChange={(e) => setEndpointUrl(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Rate Limit (req/min)</Label>
            <Input
              type="number"
              placeholder="100"
              value={rateLimit}
              onChange={(e) => setRateLimit(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Timeout (ms)</Label>
            <Input
              type="number"
              placeholder="5000"
              value={timeout}
              onChange={(e) => setTimeout(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id="active"
            checked={isActive}
            onCheckedChange={setIsActive}
          />
          <Label htmlFor="active">Enable this API</Label>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={() => {}}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={!apiName || !apiKey || !endpointUrl || isSaving}>
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : null}
          Save Configuration
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};

// Create Backup Dialog Component
const CreateBackupDialog = ({ onCreate, isCreating }: any) => {
  const [backupName, setBackupName] = useState("");
  const [backupType, setBackupType] = useState("full");
  const [frequency, setFrequency] = useState("daily");
  const [retentionDays, setRetentionDays] = useState("30");

  const handleCreate = () => {
    if (!backupName) return;
    
    onCreate({
      backup_name: backupName,
      backup_type: backupType,
      frequency,
      retention_days: parseInt(retentionDays)
    });
  };

  return (
    <DialogContent className="sm:max-w-[500px]">
      <DialogHeader>
        <DialogTitle>Create Backup Configuration</DialogTitle>
        <DialogDescription>
          Set up automated backup schedule
        </DialogDescription>
      </DialogHeader>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Backup Name</Label>
          <Input
            placeholder="Enter backup name"
            value={backupName}
            onChange={(e) => setBackupName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Backup Type</Label>
            <Select value={backupType} onValueChange={setBackupType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="full">Full Backup</SelectItem>
                <SelectItem value="incremental">Incremental</SelectItem>
                <SelectItem value="differential">Differential</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Frequency</Label>
            <Select value={frequency} onValueChange={setFrequency}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hourly">Hourly</SelectItem>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Retention Days</Label>
          <Input
            type="number"
            placeholder="30"
            value={retentionDays}
            onChange={(e) => setRetentionDays(e.target.value)}
          />
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={() => {}}>
          Cancel
        </Button>
        <Button onClick={handleCreate} disabled={!backupName || isCreating}>
          {isCreating ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : null}
          Create Backup
        </Button>
      </DialogFooter>
    </DialogContent>
  );
};

export default SystemConfigurationMaintenance;
