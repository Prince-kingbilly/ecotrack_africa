import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import api from "@/lib/api";
import { 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  Award,
  Users,
  Calendar,
  BarChart3,
  Leaf,
  Eye,
  Plus,
  RefreshCw,
  Loader2,
  MapPin,
  Activity,
  Bell,
  AlertCircle,
  Send,
  Filter
} from "lucide-react";

interface PollutionReport {
  id: number;
  title: string;
  description: string;
  category: string;
  severity_level: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  location: string;
  latitude?: number;
  longitude?: number;
  user_id: number;
  reporter_name?: string;
  reporter_email?: string;
  assigned_authority_id?: number;
  assigned_org_id?: number;
  assigned_authority_name?: string;
  assigned_org_name?: string;
  assignment_notes?: string;
  status_notes?: string;
  created_at: string;
  assigned_at?: string;
  resolved_at?: string;
}

interface PollutionAnalytics {
  summary: {
    total_reports: number;
    open_cases: number;
    investigating_cases: number;
    resolved_cases: number;
    closed_cases: number;
    avg_resolution_days: number;
  };
  category_breakdown: Array<{
    category: string;
    count: number;
    resolved_count: number;
    resolution_rate: number;
  }>;
  monthly_trend: Array<{
    month: string;
    reports_count: number;
    resolved_count: number;
  }>;
  severity_breakdown: Array<{
    severity_level: string;
    count: number;
    percentage: number;
  }>;
}

interface PollutionAlert {
  id: number;
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  target_audience: 'all' | 'nearby' | 'specific';
  affected_areas?: string[];
  created_by: number;
  created_by_name?: string;
  created_at: string;
}

interface PaginatedResponse {
  data: PollutionReport[];
  total: number;
  page: number;
  totalPages: number;
}

const PollutionManagement: React.FC = () => {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [assigning, setAssigning] = useState<number | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<number | null>(null);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [showAlertDialog, setShowAlertDialog] = useState(false);
  const [selectedReport, setSelectedReport] = useState<PollutionReport | null>(null);
  const [assignmentData, setAssignmentData] = useState({
    authority_id: '',
    organization_id: '',
    notes: ''
  });
  const [statusData, setStatusData] = useState({
    status: 'open',
    notes: ''
  });
  const [alertData, setAlertData] = useState({
    title: '',
    message: '',
    severity: 'medium' as const,
    target_audience: 'all' as const,
    affected_areas: ''
  });

  const queryClient = useQueryClient();

  // Fetch pollution reports
  const { data, isLoading, refetch } = useQuery<PaginatedResponse>({
    queryKey: ['admin-pollution-reports', page, statusFilter, categoryFilter],
    queryFn: async () => {
      const result = await api.get('/admin/pollution-reports', {
        params: { page, limit: 10, status: statusFilter, category: categoryFilter },
      });
      return result;
    },
    staleTime: 20_000,
  });

  // Fetch categories
  const { data: categoriesData } = useQuery<{ data: string[] }>({
    queryKey: ['admin-pollution-categories'],
    queryFn: async () => {
      const result = await api.get('/admin/pollution-categories');
      return result;
    },
    staleTime: 60_000,
  });

  // Fetch authorities for assignment
  const { data: authoritiesData } = useQuery<{ data: any[] }>({
    queryKey: ['admin-authorities'],
    queryFn: async () => {
      const result = await api.get('/admin/authorities');
      return result;
    },
    staleTime: 60_000,
  });

  // Fetch analytics
  const { data: analyticsData, isLoading: analyticsLoading } = useQuery<PollutionAnalytics>({
    queryKey: ['admin-pollution-analytics'],
    queryFn: async () => {
      const result = await api.get('/admin/pollution-analytics');
      return result;
    },
    staleTime: 60_000,
  });

  // Fetch alerts
  const { data: alertsData, isLoading: alertsLoading } = useQuery<{ data: PollutionAlert[] }>({
    queryKey: ['admin-pollution-alerts'],
    queryFn: async () => {
      const result = await api.get('/admin/pollution-alerts');
      return result;
    },
    staleTime: 30_000,
  });

  const onAssignCase = async () => {
    if (!selectedReport) return;
    setAssigning(selectedReport.id);
    try {
      await api.patch(`/admin/pollution-reports/${selectedReport.id}/assign`, {
        authority_id: assignmentData.authority_id ? parseInt(assignmentData.authority_id) : undefined,
        organization_id: assignmentData.organization_id ? parseInt(assignmentData.organization_id) : undefined,
        notes: assignmentData.notes || undefined,
      });
      toast({ 
        title: 'Case Assigned', 
        description: 'Pollution case has been assigned successfully.' 
      });
      queryClient.invalidateQueries({ queryKey: ['admin-pollution-reports'] });
      setShowAssignDialog(false);
      setSelectedReport(null);
      setAssignmentData({ authority_id: '', organization_id: '', notes: '' });
    } catch (error: any) {
      toast({ 
        title: 'Error', 
        description: error.message || 'Unable to assign case', 
        variant: 'destructive' 
      });
    } finally {
      setAssigning(null);
    }
  };

  const onUpdateStatus = async () => {
    if (!selectedReport) return;
    setUpdatingStatus(selectedReport.id);
    try {
      await api.patch(`/admin/pollution-reports/${selectedReport.id}/status`, {
        status: statusData.status,
        notes: statusData.notes || undefined,
      });
      toast({ 
        title: 'Status Updated', 
        description: `Case status updated to ${statusData.status}` 
      });
      queryClient.invalidateQueries({ queryKey: ['admin-pollution-reports'] });
      setShowStatusDialog(false);
      setSelectedReport(null);
      setStatusData({ status: 'open', notes: '' });
    } catch (error: any) {
      toast({ 
        title: 'Error', 
        description: error.message || 'Unable to update status', 
        variant: 'destructive' 
      });
    } finally {
      setUpdatingStatus(null);
    }
  };

  const onSendAlert = async () => {
    if (!alertData.title || !alertData.message) return;
    try {
      await api.post('/admin/pollution-alerts', {
        title: alertData.title,
        message: alertData.message,
        severity: alertData.severity,
        target_audience: alertData.target_audience,
        affected_areas: alertData.affected_areas ? alertData.affected_areas.split(',').map(a => a.trim()) : undefined,
      });
      toast({ 
        title: 'Alert Sent', 
        description: 'Pollution alert has been sent successfully.' 
      });
      queryClient.invalidateQueries({ queryKey: ['admin-pollution-alerts'] });
      setShowAlertDialog(false);
      setAlertData({
        title: '',
        message: '',
        severity: 'medium',
        target_audience: 'all',
        affected_areas: ''
      });
    } catch (error: any) {
      toast({ 
        title: 'Error', 
        description: error.message || 'Unable to send alert', 
        variant: 'destructive' 
      });
    }
  };

  const openAssignDialog = (report: PollutionReport) => {
    setSelectedReport(report);
    setAssignmentData({
      authority_id: report.assigned_authority_id?.toString() || '',
      organization_id: report.assigned_org_id?.toString() || '',
      notes: report.assignment_notes || ''
    });
    setShowAssignDialog(true);
  };

  const openStatusDialog = (report: PollutionReport) => {
    setSelectedReport(report);
    setStatusData({
      status: report.status,
      notes: report.status_notes || ''
    });
    setShowStatusDialog(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'bg-emerald-100 text-emerald-700';
      case 'investigating': return 'bg-blue-100 text-blue-700';
      case 'closed': return 'bg-gray-100 text-gray-700';
      case 'open': return 'bg-amber-100 text-amber-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-700';
      case 'high': return 'bg-orange-100 text-orange-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            <div>
              <CardTitle>Pollution Reporting Management</CardTitle>
              <CardDescription>Monitor, categorize, and manage pollution reports</CardDescription>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="reports" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="reports" className="gap-2">
              <AlertTriangle className="w-4 h-4" />
              Reports
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="workflow" className="gap-2">
              <Activity className="w-4 h-4" />
              Workflow
            </TabsTrigger>
            <TabsTrigger value="alerts" className="gap-2">
              <Bell className="w-4 h-4" />
              Alerts
            </TabsTrigger>
            <TabsTrigger value="trends" className="gap-2">
              <TrendingUp className="w-4 h-4" />
              Trends
            </TabsTrigger>
          </TabsList>

          {/* Reports Tab */}
          <TabsContent value="reports" className="mt-4">
            <div className="mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Filters:</span>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="investigating">Investigating</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categoriesData?.data?.map((category) => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <p className="text-sm text-muted-foreground">Total: {data?.total ?? 'Loading...'}</p>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Reporter</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, idx) => (
                      <TableRow key={idx}>
                        <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      </TableRow>
                    ))
                  ) : data?.data?.length ? (
                    data.data.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell className="font-mono">#{report.id}</TableCell>
                        <TableCell className="font-medium">{report.title}</TableCell>
                        <TableCell>{report.category}</TableCell>
                        <TableCell>
                          <Badge className={getSeverityColor(report.severity_level)}>
                            {report.severity_level}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(report.status)}>
                            {report.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{report.location}</TableCell>
                        <TableCell>{report.reporter_name || 'Unknown'}</TableCell>
                        <TableCell>
                          {report.assigned_authority_name || report.assigned_org_name || '—'}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => openAssignDialog(report)}
                              disabled={assigning === report.id}
                            >
                              <Users className="w-3 h-3 mr-1" /> Assign
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => openStatusDialog(report)}
                              disabled={updatingStatus === report.id}
                            >
                              <Activity className="w-3 h-3 mr-1" /> Status
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-6">
                        No pollution reports found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {data && data.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm">Page {data.page} of {data.totalPages}</span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Prev</Button>
                  <Button size="sm" variant="outline" onClick={() => setPage(p => Math.min(data.totalPages, p + 1))} disabled={page === data.totalPages}>Next</Button>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="mt-4">
            {analyticsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
            ) : analyticsData ? (
              <div className="space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-amber-600" />
                      <div className="text-2xl font-bold text-amber-600">{analyticsData.summary.total_reports.toLocaleString()}</div>
                      <div className="text-sm text-muted-foreground">Total Reports</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <AlertCircle className="w-8 h-8 mx-auto mb-2 text-red-600" />
                      <div className="text-2xl font-bold text-red-600">{analyticsData.summary.open_cases.toLocaleString()}</div>
                      <div className="text-sm text-muted-foreground">Open Cases</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Activity className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                      <div className="text-2xl font-bold text-blue-600">{analyticsData.summary.investigating_cases.toLocaleString()}</div>
                      <div className="text-sm text-muted-foreground">Investigating</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-600" />
                      <div className="text-2xl font-bold text-emerald-600">{analyticsData.summary.resolved_cases.toLocaleString()}</div>
                      <div className="text-sm text-muted-foreground">Resolved</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Calendar className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                      <div className="text-2xl font-bold text-purple-600">{analyticsData.summary.avg_resolution_days?.toFixed(1) || 'N/A'}</div>
                      <div className="text-sm text-muted-foreground">Avg Resolution Days</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Category Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle>Category Breakdown</CardTitle>
                    <CardDescription>Pollution reports by category and resolution rates</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Category</TableHead>
                            <TableHead>Total Reports</TableHead>
                            <TableHead>Resolved</TableHead>
                            <TableHead>Resolution Rate</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {analyticsData.category_breakdown?.length ? (
                            analyticsData.category_breakdown.map((category, index) => (
                              <TableRow key={index}>
                                <TableCell className="font-medium">{category.category}</TableCell>
                                <TableCell>{category.count}</TableCell>
                                <TableCell>{category.resolved_count}</TableCell>
                                <TableCell>
                                  <span className="text-emerald-600 font-medium">{category.resolution_rate}%</span>
                                </TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={4} className="text-center py-6">
                                No category data available.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>

                {/* Severity Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle>Severity Distribution</CardTitle>
                    <CardDescription>Reports by severity level</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Severity</TableHead>
                            <TableHead>Count</TableHead>
                            <TableHead>Percentage</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {analyticsData.severity_breakdown?.length ? (
                            analyticsData.severity_breakdown.map((severity, index) => (
                              <TableRow key={index}>
                                <TableCell>
                                  <Badge className={getSeverityColor(severity.severity_level)}>
                                    {severity.severity_level}
                                  </Badge>
                                </TableCell>
                                <TableCell>{severity.count}</TableCell>
                                <TableCell>
                                  <span className="font-medium">{severity.percentage}%</span>
                                </TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={3} className="text-center py-6">
                                No severity data available.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : null}
          </TabsContent>

          {/* Workflow Tab */}
          <TabsContent value="workflow" className="mt-4">
            <div className="text-center py-12 text-muted-foreground">
              <Activity className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Case Workflow Management</h3>
              <p>Manage the complete lifecycle of pollution cases from reporting to resolution.</p>
            </div>
          </TabsContent>

          {/* Alerts Tab */}
          <TabsContent value="alerts" className="mt-4">
            <div className="mb-4">
              <Button onClick={() => setShowAlertDialog(true)} className="gap-2">
                <Send className="w-4 h-4" />
                Send Alert
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Target Audience</TableHead>
                    <TableHead>Created By</TableHead>
                    <TableHead>Created At</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {alertsLoading ? (
                    Array.from({ length: 3 }).map((_, idx) => (
                      <TableRow key={idx}>
                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      </TableRow>
                    ))
                  ) : alertsData?.data?.length ? (
                    alertsData.data.map((alert) => (
                      <TableRow key={alert.id}>
                        <TableCell className="font-medium">{alert.title}</TableCell>
                        <TableCell>{alert.message}</TableCell>
                        <TableCell>
                          <Badge className={getSeverityColor(alert.severity)}>
                            {alert.severity}
                          </Badge>
                        </TableCell>
                        <TableCell>{alert.target_audience}</TableCell>
                        <TableCell>{alert.created_by_name || 'Admin'}</TableCell>
                        <TableCell>{new Date(alert.created_at).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-6">
                        No alerts sent yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* Trends Tab */}
          <TabsContent value="trends" className="mt-4">
            {analyticsData?.monthly_trend?.length ? (
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Trends</CardTitle>
                  <CardDescription>Pollution reports and resolutions over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Month</TableHead>
                          <TableHead>Reports</TableHead>
                          <TableHead>Resolved</TableHead>
                          <TableHead>Resolution Rate</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {analyticsData.monthly_trend.map((trend, index) => (
                          <TableRow key={index}>
                            <TableCell>{trend.month}</TableCell>
                            <TableCell>{trend.reports_count}</TableCell>
                            <TableCell>{trend.resolved_count}</TableCell>
                            <TableCell>
                              <span className="text-emerald-600 font-medium">
                                {trend.reports_count > 0 ? ((trend.resolved_count / trend.reports_count) * 100).toFixed(1) : 0}%
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <TrendingUp className="w-16 h-16 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Trend Analysis</h3>
                <p>Monitor pollution reporting trends and patterns over time.</p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Assign Case Dialog */}
        <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign Case</DialogTitle>
              <DialogDescription>
                Assign pollution case #{selectedReport?.id} to authority or organization
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium">Assign to Authority</label>
                <Select value={assignmentData.authority_id} onValueChange={(value) => setAssignmentData(prev => ({ ...prev, authority_id: value }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Choose authority..." />
                  </SelectTrigger>
                  <SelectContent>
                    {authoritiesData?.data?.map((authority) => (
                      <SelectItem key={authority.id} value={authority.id.toString()}>
                        {authority.display_name} {authority.organization_name && `(${authority.organization_name})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Notes</label>
                <Textarea
                  value={assignmentData.notes}
                  onChange={(e) => setAssignmentData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Assignment notes..."
                  className="mt-1"
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowAssignDialog(false)}>
                Cancel
              </Button>
              <Button onClick={onAssignCase} disabled={assigning === selectedReport?.id}>
                {assigning === selectedReport?.id && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Assign Case
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Update Status Dialog */}
        <Dialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Update Case Status</DialogTitle>
              <DialogDescription>
                Update status for case #{selectedReport?.id}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium">Status</label>
                <Select value={statusData.status} onValueChange={(value: any) => setStatusData(prev => ({ ...prev, status: value }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="investigating">Investigating</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Notes</label>
                <Textarea
                  value={statusData.notes}
                  onChange={(e) => setStatusData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Status update notes..."
                  className="mt-1"
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowStatusDialog(false)}>
                Cancel
              </Button>
              <Button onClick={onUpdateStatus} disabled={updatingStatus === selectedReport?.id}>
                {updatingStatus === selectedReport?.id && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Update Status
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Send Alert Dialog */}
        <Dialog open={showAlertDialog} onOpenChange={setShowAlertDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send Pollution Alert</DialogTitle>
              <DialogDescription>
                Send an alert about pollution incidents
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium">Alert Title</label>
                <Input
                  value={alertData.title}
                  onChange={(e) => setAlertData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter alert title"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Message</label>
                <Textarea
                  value={alertData.message}
                  onChange={(e) => setAlertData(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Enter alert message"
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Severity</label>
                  <Select value={alertData.severity} onValueChange={(value: any) => setAlertData(prev => ({ ...prev, severity: value }))}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select severity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Target Audience</label>
                  <Select value={alertData.target_audience} onValueChange={(value: any) => setAlertData(prev => ({ ...prev, target_audience: value }))}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select audience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="nearby">Nearby Users</SelectItem>
                      <SelectItem value="specific">Specific Areas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Affected Areas (comma-separated)</label>
                <Input
                  value={alertData.affected_areas}
                  onChange={(e) => setAlertData(prev => ({ ...prev, affected_areas: e.target.value }))}
                  placeholder="Area 1, Area 2, Area 3"
                  className="mt-1"
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowAlertDialog(false)}>
                Cancel
              </Button>
              <Button onClick={onSendAlert} disabled={!alertData.title || !alertData.message}>
                Send Alert
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default PollutionManagement;
