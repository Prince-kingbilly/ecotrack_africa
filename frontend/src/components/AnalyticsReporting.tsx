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
  BarChart3, 
  TrendingUp, 
  Activity, 
  MapPin, 
  Users, 
  FileText, 
  Download,
  RefreshCw,
  Loader2,
  Eye,
  Calendar,
  Target,
  AlertTriangle,
  TreePine,
  Trash2,
  Clock,
  Award,
  Globe,
  Filter,
  Play,
  CheckCircle2
} from "lucide-react";

interface SystemReport {
  report_date: string;
  total_reports: number;
  pollution_reports: number;
  waste_reports: number;
  tree_reports: number;
  critical_reports: number;
  resolved_reports: number;
  avg_resolution_time: number;
  unique_reporters: number;
}

interface Hotspot {
  location: string;
  latitude: number;
  longitude: number;
  pollution_count?: number;
  waste_count?: number;
  tree_count?: number;
  critical_count?: number;
  severity_score?: number;
  avg_co2_offset?: number;
  total_co2_offset?: number;
  country_name: string;
}

interface PerformanceMetrics {
  avg_resolution_days: number;
  min_resolution_days: number;
  max_resolution_days: number;
  resolved_within_1_day: number;
  resolved_within_3_days: number;
  resolved_within_7_days: number;
  total_resolved: number;
}

interface ResolutionByType {
  type: string;
  total_reports: number;
  resolved_reports: number;
  resolution_rate: number;
  avg_resolution_time: number;
}

interface PerformanceByCountry {
  country_name: string;
  country_code: string;
  total_reports: number;
  resolved_reports: number;
  resolution_rate: number;
  avg_resolution_time: number;
  unique_reporters: number;
}

interface EngagementMetrics {
  total_active_users: number;
  users_with_reports: number;
  users_with_trees: number;
  total_reports: number;
  total_trees: number;
  avg_reports_per_user: number;
  avg_trees_per_user: number;
}

interface TopContributor {
  id: number;
  display_name: string;
  email: string;
  reports_count: number;
  trees_count: number;
  critical_reports: number;
  total_co2_offset: number;
  country_name: string;
  user_since: string;
}

interface EngagementTrend {
  date: string;
  new_users: number;
  active_reporters: number;
  reports_submitted: number;
  trees_planted: number;
}

interface ReportHistory {
  id: number;
  type: string;
  start_date: string;
  end_date: string;
  country_id?: number;
  format: string;
  created_by_name?: string;
  created_at: string;
}

const AnalyticsReporting: React.FC = () => {
  const [timeframe, setTimeframe] = useState('30');
  const [countryId, setCountryId] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [reportData, setReportData] = useState({
    report_type: 'summary' as const,
    start_date: '',
    end_date: '',
    country_id: '',
    format: 'json' as const,
    filters: {
      report_types: [] as string[],
      severity_levels: [] as string[],
      include_charts: false,
    }
  });

  const queryClient = useQueryClient();

  // Fetch countries for filter
  const { data: countriesData } = useQuery<{ data: any[] }>({
    queryKey: ['admin-countries'],
    queryFn: async () => {
      const result = await api.get('/admin/countries');
      return result;
    },
    staleTime: 60_000,
  });

  // Fetch system reports
  const { data: systemReportsData, isLoading: systemLoading, refetch: refetchSystemReports } = useQuery<{ data: SystemReport[] }>({
    queryKey: ['admin-analytics-system-reports', startDate, endDate, countryId],
    queryFn: async () => {
      const params: any = {};
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      if (countryId !== 'all') params.country_id = countryId;
      const result = await api.get('/admin/analytics/system-reports', { params });
      return result;
    },
    staleTime: 30_000,
  });

  // Fetch hotspots
  const { data: hotspotsData, isLoading: hotspotsLoading, refetch: refetchHotspots } = useQuery<{
    pollution_hotspots: Hotspot[];
    waste_hotspots: Hotspot[];
    tree_hotspots: Hotspot[];
  }>({
    queryKey: ['admin-analytics-hotspots', timeframe, countryId],
    queryFn: async () => {
      const params: any = { timeframe };
      if (countryId !== 'all') params.country_id = countryId;
      const result = await api.get('/admin/analytics/hotspots', { params });
      return result;
    },
    staleTime: 30_000,
  });

  // Fetch performance metrics
  const { data: performanceData, isLoading: performanceLoading, refetch: refetchPerformance } = useQuery<{
    response_metrics: PerformanceMetrics;
    resolution_by_type: ResolutionByType[];
    performance_by_country: PerformanceByCountry[];
  }>({
    queryKey: ['admin-analytics-performance', timeframe, countryId],
    queryFn: async () => {
      const params: any = { timeframe };
      if (countryId !== 'all') params.country_id = countryId;
      const result = await api.get('/admin/analytics/performance', { params });
      return result;
    },
    staleTime: 30_000,
  });

  // Fetch user engagement
  const { data: engagementData, isLoading: engagementLoading, refetch: refetchEngagement } = useQuery<{
    engagement_metrics: EngagementMetrics;
    top_contributors: TopContributor[];
    engagement_trends: EngagementTrend[];
  }>({
    queryKey: ['admin-analytics-user-engagement', timeframe, countryId],
    queryFn: async () => {
      const params: any = { timeframe };
      if (countryId !== 'all') params.country_id = countryId;
      const result = await api.get('/admin/analytics/user-engagement', { params });
      return result;
    },
    staleTime: 30_000,
  });

  // Fetch reports history
  const { data: reportsHistoryData, isLoading: historyLoading, refetch: refetchHistory } = useQuery<{ data: ReportHistory[] }>({
    queryKey: ['admin-analytics-reports-history'],
    queryFn: async () => {
      const result = await api.get('/admin/analytics/reports-history');
      return result;
    },
    staleTime: 60_000,
  });

  const onGenerateReport = async () => {
    if (!reportData.start_date || !reportData.end_date) {
      toast({
        title: 'Error',
        description: 'Please select start and end dates',
        variant: 'destructive',
      });
      return;
    }

    setGeneratingReport(true);
    try {
      const response = await api.post('/admin/analytics/generate-report', reportData);
      
      if (reportData.format === 'csv') {
        // CSV download is handled by the browser
        toast({
          title: 'Report Generated',
          description: 'CSV report has been downloaded',
        });
      } else {
        toast({
          title: 'Report Generated',
          description: `Report with ${response.data.record_count} records generated`,
        });
      }
      
      queryClient.invalidateQueries({ queryKey: ['admin-analytics-reports-history'] });
      setShowReportDialog(false);
      
      // Reset form
      setReportData({
        report_type: 'summary',
        start_date: '',
        end_date: '',
        country_id: '',
        format: 'json',
        filters: {
          report_types: [],
          severity_levels: [],
          include_charts: false,
        }
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Unable to generate report',
        variant: 'destructive',
      });
    } finally {
      setGeneratingReport(false);
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getSeverityColor = (score: number) => {
    if (score >= 0.75) return 'bg-red-100 text-red-700';
    if (score >= 0.5) return 'bg-orange-100 text-orange-700';
    if (score >= 0.25) return 'bg-yellow-100 text-yellow-700';
    return 'bg-green-100 text-green-700';
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            <div>
              <CardTitle>Analytics & Reporting</CardTitle>
              <CardDescription>View system reports, monitor performance, and generate insights</CardDescription>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => {
              refetchSystemReports();
              refetchHotspots();
              refetchPerformance();
              refetchEngagement();
              refetchHistory();
            }} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
            <Button onClick={() => setShowReportDialog(true)} className="gap-2">
              <FileText className="w-4 h-4" />
              Generate Report
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-4">
          <div>
            <label className="text-sm font-medium">Time Frame</label>
            <Select value={timeframe} onValueChange={setTimeframe}>
              <SelectTrigger className="w-32 mt-1">
                <SelectValue placeholder="Select timeframe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium">Country</label>
            <Select value={countryId} onValueChange={setCountryId}>
              <SelectTrigger className="w-40 mt-1">
                <SelectValue placeholder="All countries" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Countries</SelectItem>
                {countriesData?.data?.map((country) => (
                  <SelectItem key={country.id} value={country.id.toString()}>
                    {country.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium">Start Date</label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-40 mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium">End Date</label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-40 mt-1"
            />
          </div>
        </div>

        <Tabs defaultValue="reports" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="reports" className="gap-2">
              <FileText className="w-4 h-4" />
              System Reports
            </TabsTrigger>
            <TabsTrigger value="hotspots" className="gap-2">
              <MapPin className="w-4 h-4" />
              Hotspots
            </TabsTrigger>
            <TabsTrigger value="performance" className="gap-2">
              <Activity className="w-4 h-4" />
              Performance
            </TabsTrigger>
            <TabsTrigger value="engagement" className="gap-2">
              <Users className="w-4 h-4" />
              User Engagement
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <Clock className="w-4 h-4" />
              Report History
            </TabsTrigger>
          </TabsList>

          {/* System Reports Tab */}
          <TabsContent value="reports" className="mt-4">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Total Reports</TableHead>
                    <TableHead>Pollution</TableHead>
                    <TableHead>Waste</TableHead>
                    <TableHead>Trees</TableHead>
                    <TableHead>Critical</TableHead>
                    <TableHead>Resolved</TableHead>
                    <TableHead>Avg Resolution</TableHead>
                    <TableHead>Unique Reporters</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {systemLoading ? (
                    Array.from({ length: 5 }).map((_, idx) => (
                      <TableRow key={idx}>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      </TableRow>
                    ))
                  ) : systemReportsData?.data?.length ? (
                    systemReportsData.data.map((report, index) => (
                      <TableRow key={index}>
                        <TableCell>{formatDate(report.report_date)}</TableCell>
                        <TableCell className="font-medium">{formatNumber(report.total_reports)}</TableCell>
                        <TableCell>{formatNumber(report.pollution_reports)}</TableCell>
                        <TableCell>{formatNumber(report.waste_reports)}</TableCell>
                        <TableCell>{formatNumber(report.tree_reports)}</TableCell>
                        <TableCell>
                          <Badge className="bg-red-100 text-red-700">
                            {formatNumber(report.critical_reports)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-green-100 text-green-700">
                            {formatNumber(report.resolved_reports)}
                          </Badge>
                        </TableCell>
                        <TableCell>{report.avg_resolution_time?.toFixed(1) || 'N/A'} days</TableCell>
                        <TableCell>{formatNumber(report.unique_reporters)}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-6">
                        No system reports data available.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* Hotspots Tab */}
          <TabsContent value="hotspots" className="mt-4">
            <div className="space-y-6">
              {/* Pollution Hotspots */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    Pollution Hotspots
                  </CardTitle>
                  <CardDescription>Areas with high pollution reporting activity</CardDescription>
                </CardHeader>
                <CardContent>
                  {hotspotsLoading ? (
                    <Skeleton className="h-32 w-full" />
                  ) : hotspotsData?.pollution_hotspots?.length ? (
                    <div className="space-y-2">
                      {hotspotsData.pollution_hotspots.map((hotspot, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <MapPin className="w-4 h-4 text-red-600" />
                            <div>
                              <p className="font-medium">{hotspot.location}</p>
                              <p className="text-sm text-muted-foreground">{hotspot.country_name}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="font-medium">{formatNumber(hotspot.pollution_count || 0)} reports</p>
                              <p className="text-sm text-muted-foreground">{formatNumber(hotspot.critical_count || 0)} critical</p>
                            </div>
                            <Badge className={getSeverityColor(hotspot.severity_score || 0)}>
                              Severity: {(hotspot.severity_score || 0).toFixed(2)}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">No pollution hotspots found.</p>
                  )}
                </CardContent>
              </Card>

              {/* Waste Hotspots */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trash2 className="w-5 h-5 text-orange-600" />
                    Waste Hotspots
                  </CardTitle>
                  <CardDescription>Areas with high waste reporting activity</CardDescription>
                </CardHeader>
                <CardContent>
                  {hotspotsLoading ? (
                    <Skeleton className="h-32 w-full" />
                  ) : hotspotsData?.waste_hotspots?.length ? (
                    <div className="space-y-2">
                      {hotspotsData.waste_hotspots.map((hotspot, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <MapPin className="w-4 h-4 text-orange-600" />
                            <div>
                              <p className="font-medium">{hotspot.location}</p>
                              <p className="text-sm text-muted-foreground">{hotspot.country_name}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="font-medium">{formatNumber(hotspot.waste_count || 0)} reports</p>
                              <p className="text-sm text-muted-foreground">{formatNumber(hotspot.critical_count || 0)} critical</p>
                            </div>
                            <Badge className={getSeverityColor(hotspot.severity_score || 0)}>
                              Severity: {(hotspot.severity_score || 0).toFixed(2)}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">No waste hotspots found.</p>
                  )}
                </CardContent>
              </Card>

              {/* Tree Planting Hotspots */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TreePine className="w-5 h-5 text-green-600" />
                    Tree Planting Hotspots
                  </CardTitle>
                  <CardDescription>Areas with high tree planting activity</CardDescription>
                </CardHeader>
                <CardContent>
                  {hotspotsLoading ? (
                    <Skeleton className="h-32 w-full" />
                  ) : hotspotsData?.tree_hotspots?.length ? (
                    <div className="space-y-2">
                      {hotspotsData.tree_hotspots.map((hotspot, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <MapPin className="w-4 h-4 text-green-600" />
                            <div>
                              <p className="font-medium">{hotspot.location}</p>
                              <p className="text-sm text-muted-foreground">{hotspot.country_name}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="font-medium">{formatNumber(hotspot.tree_count || 0)} trees</p>
                              <p className="text-sm text-muted-foreground">{formatNumber(hotspot.total_co2_offset || 0)} kg CO₂</p>
                            </div>
                            <Badge className="bg-green-100 text-green-700">
                              High Activity
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">No tree planting hotspots found.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="mt-4">
            <div className="space-y-6">
              {/* Response Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-blue-600" />
                    Response Time Metrics
                  </CardTitle>
                  <CardDescription>System performance and resolution times</CardDescription>
                </CardHeader>
                <CardContent>
                  {performanceLoading ? (
                    <Skeleton className="h-32 w-full" />
                  ) : performanceData ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-blue-600">
                          {performanceData.response_metrics.avg_resolution_days?.toFixed(1) || '0'}
                        </p>
                        <p className="text-sm text-muted-foreground">Avg Resolution (days)</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-green-600">
                          {formatNumber(performanceData.response_metrics.resolved_within_1_day)}
                        </p>
                        <p className="text-sm text-muted-foreground">Resolved in 1 day</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-orange-600">
                          {formatNumber(performanceData.response_metrics.resolved_within_3_days)}
                        </p>
                        <p className="text-sm text-muted-foreground">Resolved in 3 days</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-purple-600">
                          {formatNumber(performanceData.response_metrics.total_resolved)}
                        </p>
                        <p className="text-sm text-muted-foreground">Total Resolved</p>
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              {/* Resolution by Type */}
              <Card>
                <CardHeader>
                  <CardTitle>Resolution Rate by Type</CardTitle>
                  <CardDescription>Performance metrics by report type</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Type</TableHead>
                          <TableHead>Total Reports</TableHead>
                          <TableHead>Resolved</TableHead>
                          <TableHead>Resolution Rate</TableHead>
                          <TableHead>Avg Resolution Time</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {performanceLoading ? (
                          Array.from({ length: 3 }).map((_, idx) => (
                            <TableRow key={idx}>
                              <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                            </TableRow>
                          ))
                        ) : performanceData?.resolution_by_type?.length ? (
                          performanceData.resolution_by_type.map((type, index) => (
                            <TableRow key={index}>
                              <TableCell className="font-medium capitalize">{type.type}</TableCell>
                              <TableCell>{formatNumber(type.total_reports)}</TableCell>
                              <TableCell>{formatNumber(type.resolved_reports)}</TableCell>
                              <TableCell>
                                <Badge className="bg-emerald-100 text-emerald-700">
                                  {type.resolution_rate}%
                                </Badge>
                              </TableCell>
                              <TableCell>{type.avg_resolution_time?.toFixed(1) || 'N/A'} days</TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-6">
                              No performance data available.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* Performance by Country */}
              <Card>
                <CardHeader>
                  <CardTitle>Performance by Country</CardTitle>
                  <CardDescription>Country-specific performance metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Country</TableHead>
                          <TableHead>Total Reports</TableHead>
                          <TableHead>Resolved</TableHead>
                          <TableHead>Resolution Rate</TableHead>
                          <TableHead>Avg Resolution Time</TableHead>
                          <TableHead>Unique Reporters</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {performanceLoading ? (
                          Array.from({ length: 3 }).map((_, idx) => (
                            <TableRow key={idx}>
                              <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                            </TableRow>
                          ))
                        ) : performanceData?.performance_by_country?.length ? (
                          performanceData.performance_by_country.map((country, index) => (
                            <TableRow key={index}>
                              <TableCell className="font-medium">{country.country_name}</TableCell>
                              <TableCell>{formatNumber(country.total_reports)}</TableCell>
                              <TableCell>{formatNumber(country.resolved_reports)}</TableCell>
                              <TableCell>
                                <Badge className="bg-emerald-100 text-emerald-700">
                                  {country.resolution_rate}%
                                </Badge>
                              </TableCell>
                              <TableCell>{country.avg_resolution_time?.toFixed(1) || 'N/A'} days</TableCell>
                              <TableCell>{formatNumber(country.unique_reporters)}</TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-6">
                              No country performance data available.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* User Engagement Tab */}
          <TabsContent value="engagement" className="mt-4">
            <div className="space-y-6">
              {/* Engagement Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-purple-600" />
                    User Engagement Metrics
                  </CardTitle>
                  <CardDescription>Overall user activity and participation</CardDescription>
                </CardHeader>
                <CardContent>
                  {engagementLoading ? (
                    <Skeleton className="h-32 w-full" />
                  ) : engagementData ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-purple-600">
                          {formatNumber(engagementData.engagement_metrics.total_active_users)}
                        </p>
                        <p className="text-sm text-muted-foreground">Active Users</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-blue-600">
                          {formatNumber(engagementData.engagement_metrics.users_with_reports)}
                        </p>
                        <p className="text-sm text-muted-foreground">Users with Reports</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-green-600">
                          {formatNumber(engagementData.engagement_metrics.total_reports)}
                        </p>
                        <p className="text-sm text-muted-foreground">Total Reports</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-emerald-600">
                          {formatNumber(engagementData.engagement_metrics.total_trees)}
                        </p>
                        <p className="text-sm text-muted-foreground">Total Trees</p>
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              {/* Top Contributors */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-600" />
                    Top Contributors
                  </CardTitle>
                  <CardDescription>Most active users in the system</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>User</TableHead>
                          <TableHead>Reports</TableHead>
                          <TableHead>Trees</TableHead>
                          <TableHead>Critical Reports</TableHead>
                          <TableHead>CO₂ Offset</TableHead>
                          <TableHead>Country</TableHead>
                          <TableHead>Member Since</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {engagementLoading ? (
                          Array.from({ length: 5 }).map((_, idx) => (
                            <TableRow key={idx}>
                              <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                            </TableRow>
                          ))
                        ) : engagementData?.top_contributors?.length ? (
                          engagementData.top_contributors.map((contributor, index) => (
                            <TableRow key={index}>
                              <TableCell>
                                <div>
                                  <p className="font-medium">{contributor.display_name}</p>
                                  <p className="text-sm text-muted-foreground">{contributor.email}</p>
                                </div>
                              </TableCell>
                              <TableCell>{formatNumber(contributor.reports_count)}</TableCell>
                              <TableCell>{formatNumber(contributor.trees_count)}</TableCell>
                              <TableCell>
                                <Badge className="bg-red-100 text-red-700">
                                  {formatNumber(contributor.critical_reports)}
                                </Badge>
                              </TableCell>
                              <TableCell>{formatNumber(contributor.total_co2_offset)} kg</TableCell>
                              <TableCell>{contributor.country_name}</TableCell>
                              <TableCell>{formatDate(contributor.user_since)}</TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center py-6">
                              No contributor data available.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Report History Tab */}
          <TabsContent value="history" className="mt-4">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report Type</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead>Format</TableHead>
                    <TableHead>Created By</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historyLoading ? (
                    Array.from({ length: 5 }).map((_, idx) => (
                      <TableRow key={idx}>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      </TableRow>
                    ))
                  ) : reportsHistoryData?.data?.length ? (
                    reportsHistoryData.data.map((report, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Badge variant="secondary">{report.type}</Badge>
                        </TableCell>
                        <TableCell>
                          {formatDate(report.start_date)} - {formatDate(report.end_date)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">All Countries</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-blue-100 text-blue-700">{report.format.toUpperCase()}</Badge>
                        </TableCell>
                        <TableCell>{report.created_by_name || 'System'}</TableCell>
                        <TableCell>{formatDate(report.created_at)}</TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline">
                            <Eye className="w-3 h-3 mr-1" /> View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6">
                        No report history available.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>

        {/* Generate Report Dialog */}
        <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Generate Analytics Report</DialogTitle>
              <DialogDescription>
                Create a comprehensive analytics report for the selected period
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Report Type</label>
                  <Select value={reportData.report_type} onValueChange={(value: any) => setReportData(prev => ({ ...prev, report_type: value }))}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select report type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="summary">Summary Report</SelectItem>
                      <SelectItem value="detailed">Detailed Report</SelectItem>
                      <SelectItem value="hotspots">Hotspots Analysis</SelectItem>
                      <SelectItem value="performance">Performance Metrics</SelectItem>
                      <SelectItem value="engagement">User Engagement</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Format</label>
                  <Select value={reportData.format} onValueChange={(value: any) => setReportData(prev => ({ ...prev, format: value }))}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select format" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="json">JSON</SelectItem>
                      <SelectItem value="csv">CSV</SelectItem>
                      <SelectItem value="pdf">PDF</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Start Date</label>
                  <Input
                    type="date"
                    value={reportData.start_date}
                    onChange={(e) => setReportData(prev => ({ ...prev, start_date: e.target.value }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">End Date</label>
                  <Input
                    type="date"
                    value={reportData.end_date}
                    onChange={(e) => setReportData(prev => ({ ...prev, end_date: e.target.value }))}
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Country</label>
                <Select value={reportData.country_id} onValueChange={(value) => setReportData(prev => ({ ...prev, country_id: value }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="All countries" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Countries</SelectItem>
                    {countriesData?.data?.map((country) => (
                      <SelectItem key={country.id} value={country.id.toString()}>
                        {country.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowReportDialog(false)}>
                Cancel
              </Button>
              <Button onClick={onGenerateReport} disabled={generatingReport}>
                {generatingReport && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Generate Report
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default AnalyticsReporting;
