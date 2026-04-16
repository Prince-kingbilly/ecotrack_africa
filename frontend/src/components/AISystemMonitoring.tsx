import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { 
  Brain, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  TrendingUp, 
  Settings, 
  Activity,
  Zap,
  Target,
  Eye,
  Clock,
  MapPin,
  BarChart3,
  RefreshCw,
  Loader2
} from "lucide-react";
import api from "@/lib/api";

// Types
interface AIClassification {
  id: number;
  title: string;
  description: string;
  location: string;
  category: string;
  severity_prediction: string;
  confidence_score: number;
  status: 'pending_validation' | 'validated_correct' | 'validated_override' | 'auto_approved';
  created_at: string;
}

interface SystemHealth {
  systemHealth: {
    status: 'healthy' | 'warning' | 'critical';
    accuracy: number;
  };
  processingStats: {
    total_processed: number;
    pending_validation: number;
    correct_predictions: number;
    overridden_predictions: number;
    avg_confidence: number;
  };
  errorRates: Array<{
    error_type: string;
    error_count: number;
    avg_error_confidence: number;
  }>;
  modelPerformance: Array<{
    model_name: string;
    model_version: string;
    training_data_size: number;
    last_trained: string;
    accuracy_score: number;
    precision_score: number;
    recall_score: number;
    f1_score: number;
  }>;
}

interface AutomationSetting {
  id: number;
  setting_key: string;
  setting_value: string;
  description: string;
  is_active: boolean;
  category: string;
}

interface ValidationPayload {
  id: number;
  status: string;
  validation_notes?: string;
  override_category?: string;
  override_severity?: string;
}

// Validation Dialog Component
const ValidateDialog = ({ 
  open, 
  onOpenChange, 
  classification, 
  onValidate, 
  isValidating 
}: { 
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classification: AIClassification | null;
  onValidate: (payload: ValidationPayload) => void;
  isValidating: boolean;
}) => {
  const [status, setStatus] = useState("");
  const [validationNotes, setValidationNotes] = useState("");
  const [overrideCategory, setOverrideCategory] = useState("");
  const [overrideSeverity, setOverrideSeverity] = useState("");

  const handleValidate = () => {
    if (!classification || !status) return;
    
    onValidate({
      id: classification.id,
      status,
      validation_notes: validationNotes,
      override_category: overrideCategory || undefined,
      override_severity: overrideSeverity || undefined
    });
  };

  const resetForm = () => {
    setStatus("");
    setValidationNotes("");
    setOverrideCategory("");
    setOverrideSeverity("");
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) resetForm();
    onOpenChange(newOpen);
  };

  if (!classification) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Validate AI Classification</DialogTitle>
          <DialogDescription>
            Review and validate the AI classification for this report
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="font-medium">{classification.title}</p>
            <p className="text-sm text-muted-foreground">{classification.description}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="outline">{classification.category}</Badge>
              <Badge variant="outline">{classification.severity_prediction}</Badge>
              <span className="text-sm text-muted-foreground">
                Confidence: {(classification.confidence_score * 100).toFixed(1)}%
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Validation Status *</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id="status">
                <SelectValue placeholder="Select validation status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="validated_correct">Validated Correct</SelectItem>
                <SelectItem value="validated_override">Validated with Override</SelectItem>
                <SelectItem value="auto_approved">Auto Approved</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {status === 'validated_override' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="override-category">Override Category (Optional)</Label>
                <Select value={overrideCategory} onValueChange={setOverrideCategory}>
                  <SelectTrigger id="override-category">
                    <SelectValue placeholder="Select new category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pollution">Pollution</SelectItem>
                    <SelectItem value="waste">Waste</SelectItem>
                    <SelectItem value="trees">Trees</SelectItem>
                    <SelectItem value="water">Water</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="override-severity">Override Severity (Optional)</Label>
                <Select value={overrideSeverity} onValueChange={setOverrideSeverity}>
                  <SelectTrigger id="override-severity">
                    <SelectValue placeholder="Select new severity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Validation Notes</Label>
            <Textarea
              id="notes"
              placeholder="Add notes about this validation..."
              value={validationNotes}
              onChange={(e) => setValidationNotes(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleValidate} disabled={!status || isValidating}>
            {isValidating && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            Validate Classification
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// System Health Cards Component
const SystemHealthCards = ({ health, isLoading }: { health: SystemHealth | undefined; isLoading: boolean }) => {
  const getHealthStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600';
      case 'warning': return 'text-amber-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const cards = [
    {
      title: "System Status",
      icon: Activity,
      value: health?.systemHealth?.status || 'Unknown',
      valueClassName: getHealthStatusColor(health?.systemHealth?.status || 'unknown'),
      description: "AI System Health"
    },
    {
      title: "Accuracy Rate",
      icon: Target,
      value: health?.systemHealth?.accuracy || 0,
      valueSuffix: "%",
      description: "AI Prediction Accuracy"
    },
    {
      title: "Processed Today",
      icon: Brain,
      value: health?.processingStats?.total_processed || 0,
      description: "AI Classifications"
    },
    {
      title: "Pending Validation",
      icon: Clock,
      value: health?.processingStats?.pending_validation || 0,
      description: "Awaiting Review"
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">
                <span className={card.valueClassName}>
                  {card.value}{card.valueSuffix || ''}
                </span>
              </div>
            )}
            <p className="text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

// Classifications Table Component
const ClassificationsTable = ({ 
  classifications, 
  isLoading, 
  onValidate, 
  isValidating 
}: { 
  classifications: { data: AIClassification[] } | undefined; 
  isLoading: boolean; 
  onValidate: (payload: ValidationPayload) => void; 
  isValidating: boolean;
}) => {
  const [selectedClassification, setSelectedClassification] = useState<AIClassification | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'validated_correct': return 'bg-green-100 text-green-800';
      case 'validated_override': return 'bg-amber-100 text-amber-800';
      case 'pending_validation': return 'bg-blue-100 text-blue-800';
      case 'auto_approved': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-amber-600';
    return 'text-red-600';
  };

  const handleReview = (classification: AIClassification) => {
    setSelectedClassification(classification);
    setDialogOpen(true);
  };

  const handleValidate = (payload: ValidationPayload) => {
    onValidate(payload);
    setDialogOpen(false);
    setSelectedClassification(null);
  };

  if (isLoading) {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Report</TableHead>
            <TableHead>AI Category</TableHead>
            <TableHead>Confidence</TableHead>
            <TableHead>Severity</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 5 }).map((_, i) => (
            <TableRow key={i}>
              <TableCell><Skeleton className="h-4 w-32" /></TableCell>
              <TableCell><Skeleton className="h-4 w-20" /></TableCell>
              <TableCell><Skeleton className="h-4 w-16" /></TableCell>
              <TableCell><Skeleton className="h-4 w-16" /></TableCell>
              <TableCell><Skeleton className="h-6 w-24 rounded-full" /></TableCell>
              <TableCell><Skeleton className="h-8 w-20 rounded-md" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  const data = classifications?.data || [];

  if (data.length === 0) {
    return (
      <div className="text-center py-8">
        <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">No AI classifications found</p>
      </div>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Report</TableHead>
            <TableHead>AI Category</TableHead>
            <TableHead>Confidence</TableHead>
            <TableHead>Severity</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((classification) => (
            <TableRow key={classification.id}>
              <TableCell>
                <div>
                  <p className="font-medium">{classification.title}</p>
                  <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                    {classification.location}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{classification.category}</Badge>
              </TableCell>
              <TableCell>
                <span className={`font-medium ${getConfidenceColor(classification.confidence_score)}`}>
                  {(classification.confidence_score * 100).toFixed(1)}%
                </span>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{classification.severity_prediction}</Badge>
              </TableCell>
              <TableCell>
                <Badge className={getStatusColor(classification.status)}>
                  {classification.status.replace(/_/g, ' ')}
                </Badge>
              </TableCell>
              <TableCell>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleReview(classification)}
                  disabled={isValidating}
                >
                  {isValidating && selectedClassification?.id === classification.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                  Review
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <ValidateDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        classification={selectedClassification}
        onValidate={handleValidate}
        isValidating={isValidating}
      />
    </>
  );
};

// Automation Settings Component
const AutomationSettings = ({ 
  settings, 
  isLoading, 
  onToggle, 
  isUpdating 
}: { 
  settings: { data: AutomationSetting[] } | undefined; 
  isLoading: boolean; 
  onToggle: (id: number, isActive: boolean) => void; 
  isUpdating: boolean;
}) => {
  if (isLoading) {
    return <Skeleton className="h-60" />;
  }

  const data = settings?.data || [];

  if (data.length === 0) {
    return (
      <div className="text-center py-8">
        <Settings className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">No automation settings found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {data.map((setting) => (
        <div key={setting.id} className="flex items-center justify-between p-4 border rounded-lg">
          <div className="space-y-1">
            <Label className="font-medium">{setting.setting_key.replace(/_/g, ' ')}</Label>
            <p className="text-sm text-muted-foreground">{setting.description}</p>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              checked={setting.is_active}
              onCheckedChange={(checked) => onToggle(setting.id, checked)}
              disabled={isUpdating}
              id={`setting-${setting.id}`}
            />
            <span className="text-sm text-muted-foreground">
              {setting.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

// Main Component
const AISystemMonitoring = () => {
  const queryClient = useQueryClient();
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [timeframe, setTimeframe] = useState("30");

  // Fetch AI classifications
  const { data: classifications, isLoading: classificationsLoading } = useQuery({
    queryKey: ['ai-classifications', selectedStatus, selectedCategory],
    queryFn: async () => {
      const response = await api.get('/admin/ai/classifications', {
        params: {
          status: selectedStatus !== 'all' ? selectedStatus : undefined,
          category: selectedCategory !== 'all' ? selectedCategory : undefined,
          limit: 50
        }
      });
      return response.data;
    },
    staleTime: 30000,
    refetchOnWindowFocus: false
  });

  // Fetch predictive insights
  const { data: insights, isLoading: insightsLoading } = useQuery({
    queryKey: ['ai-insights', timeframe],
    queryFn: async () => {
      const response = await api.get('/admin/ai/insights', {
        params: { timeframe }
      });
      return response.data;
    },
    staleTime: 60000
  });

  // Fetch automation settings
  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ['automation-settings'],
    queryFn: async () => {
      const response = await api.get('/admin/ai/automation-settings');
      return response.data;
    },
    staleTime: 120000
  });

  // Fetch system health
  const { data: systemHealth, isLoading: healthLoading } = useQuery({
    queryKey: ['ai-system-health'],
    queryFn: async () => {
      const response = await api.get('/admin/ai/system-health');
      return response.data;
    },
    refetchInterval: 30000,
    staleTime: 15000
  });

  // Validate AI classification mutation
  const validateClassification = useMutation({
    mutationFn: async (payload: ValidationPayload) => {
      const response = await api.post(`/admin/ai/classifications/${payload.id}/validate`, {
        status: payload.status,
        validation_notes: payload.validation_notes,
        override_category: payload.override_category,
        override_severity: payload.override_severity
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-classifications'] });
      queryClient.invalidateQueries({ queryKey: ['ai-system-health'] });
      toast({
        title: "Validation Complete",
        description: "AI classification has been validated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Validation Failed",
        description: error?.response?.data?.message || "Failed to validate classification. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Update automation setting mutation
  const updateSetting = useMutation({
    mutationFn: async ({ id, setting_value, is_active }: any) => {
      const response = await api.put(`/admin/ai/automation-settings/${id}`, {
        setting_value,
        is_active
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automation-settings'] });
      toast({
        title: "Setting Updated",
        description: "Automation setting has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error?.response?.data?.message || "Failed to update setting. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['ai-classifications'] });
    queryClient.invalidateQueries({ queryKey: ['ai-insights'] });
    queryClient.invalidateQueries({ queryKey: ['automation-settings'] });
    queryClient.invalidateQueries({ queryKey: ['ai-system-health'] });
    toast({
      title: "Refreshed",
      description: "All data has been refreshed.",
    });
  };

  const getHealthStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600';
      case 'warning': return 'text-amber-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI & System Monitoring</h1>
          <p className="text-muted-foreground mt-1">
            Monitor AI classifications, validate decisions, and manage automation settings
          </p>
        </div>
        <Button variant="outline" onClick={handleRefresh}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <SystemHealthCards health={systemHealth} isLoading={healthLoading} />

      <Tabs defaultValue="classifications" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="classifications">AI Classifications</TabsTrigger>
          <TabsTrigger value="insights">Predictive Insights</TabsTrigger>
          <TabsTrigger value="automation">Automation Settings</TabsTrigger>
          <TabsTrigger value="health">System Health</TabsTrigger>
        </TabsList>

        {/* AI Classifications Tab */}
        <TabsContent value="classifications" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>AI Classifications</CardTitle>
                  <CardDescription>
                    Review and validate AI-powered report classifications
                  </CardDescription>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending_validation">Pending Validation</SelectItem>
                      <SelectItem value="validated_correct">Validated Correct</SelectItem>
                      <SelectItem value="validated_override">Validated Override</SelectItem>
                      <SelectItem value="auto_approved">Auto Approved</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="pollution">Pollution</SelectItem>
                      <SelectItem value="waste">Waste</SelectItem>
                      <SelectItem value="trees">Trees</SelectItem>
                      <SelectItem value="water">Water</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ClassificationsTable
                classifications={classifications}
                isLoading={classificationsLoading}
                onValidate={validateClassification.mutate}
                isValidating={validateClassification.isPending}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Predictive Insights Tab */}
        <TabsContent value="insights" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Trend Predictions
                </CardTitle>
              </CardHeader>
              <CardContent>
                {insightsLoading ? (
                  <Skeleton className="h-40" />
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium">Total Reports</p>
                        <p className="text-2xl font-bold">{insights?.insights?.totalReports || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">High Risk Areas</p>
                        <p className="text-2xl font-bold text-red-600">
                          {insights?.insights?.highRiskAreas || 0}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-2">AI Accuracy</p>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{ width: `${insights?.insights?.aiAccuracy || 0}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {(insights?.insights?.aiAccuracy || 0).toFixed(1)}% accuracy
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Hotspot Predictions
                </CardTitle>
              </CardHeader>
              <CardContent>
                {insightsLoading ? (
                  <Skeleton className="h-40" />
                ) : (
                  <div className="space-y-3">
                    {insights?.hotspotPredictions?.slice(0, 5).map((hotspot: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-sm">{hotspot.location}</p>
                          <p className="text-xs text-muted-foreground">
                            {hotspot.report_types} • {hotspot.report_count} reports
                          </p>
                        </div>
                        <Badge 
                          variant={hotspot.risk_score > 2.5 ? "destructive" : "secondary"}
                        >
                          Risk: {hotspot.risk_score.toFixed(1)}
                        </Badge>
                      </div>
                    ))}
                    {(!insights?.hotspotPredictions || insights.hotspotPredictions.length === 0) && (
                      <p className="text-center text-muted-foreground py-4">No hotspot predictions available</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>AI Performance Metrics</CardTitle>
                <Select value={timeframe} onValueChange={setTimeframe}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">7 Days</SelectItem>
                    <SelectItem value="30">30 Days</SelectItem>
                    <SelectItem value="90">90 Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {insightsLoading ? (
                <Skeleton className="h-40" />
              ) : (
                <div className="space-y-4">
                  {insights?.aiPerformance?.map((perf: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{perf.category}</p>
                        <p className="text-sm text-muted-foreground">
                          {perf.total_classifications} classifications
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{perf.severity_accuracy.toFixed(1)}% accuracy</p>
                        <p className="text-sm text-muted-foreground">
                          {(perf.avg_confidence * 100).toFixed(1)}% confidence
                        </p>
                      </div>
                    </div>
                  ))}
                  {(!insights?.aiPerformance || insights.aiPerformance.length === 0) && (
                    <p className="text-center text-muted-foreground py-4">No performance data available</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Automation Settings Tab */}
        <TabsContent value="automation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Automation Settings
              </CardTitle>
              <CardDescription>
                Configure AI automation and processing rules
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AutomationSettings
                settings={settings}
                isLoading={settingsLoading}
                onToggle={(id, isActive) => 
                  updateSetting.mutate({ 
                    id, 
                    setting_value: settings?.data?.find(s => s.id === id)?.setting_value || '', 
                    is_active: isActive 
                  })
                }
                isUpdating={updateSetting.isPending}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Health Tab */}
        <TabsContent value="health" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Processing Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                {healthLoading ? (
                  <Skeleton className="h-40" />
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium">Total Processed</p>
                        <p className="text-2xl font-bold">
                          {systemHealth?.processingStats?.total_processed || 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Correct Predictions</p>
                        <p className="text-2xl font-bold text-green-600">
                          {systemHealth?.processingStats?.correct_predictions || 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Overridden</p>
                        <p className="text-2xl font-bold text-amber-600">
                          {systemHealth?.processingStats?.overridden_predictions || 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Avg Confidence</p>
                        <p className="text-2xl font-bold">
                          {((systemHealth?.processingStats?.avg_confidence || 0) * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Error Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                {healthLoading ? (
                  <Skeleton className="h-40" />
                ) : (
                  <div className="space-y-3">
                    {systemHealth?.errorRates?.map((error: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                        <div>
                          <p className="font-medium text-sm">{error.error_type}</p>
                          <p className="text-xs text-muted-foreground">
                            {(error.avg_error_confidence * 100).toFixed(1)}% confidence
                          </p>
                        </div>
                        <Badge variant="destructive">
                          {error.error_count} errors
                        </Badge>
                      </div>
                    ))}
                    {(!systemHealth?.errorRates || systemHealth.errorRates.length === 0) && (
                      <p className="text-center text-muted-foreground py-4">No errors detected</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5" />
                Model Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              {healthLoading ? (
                <Skeleton className="h-40" />
              ) : (
                <div className="space-y-4">
                  {systemHealth?.modelPerformance?.map((model: any, index: number) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-medium">{model.model_name}</p>
                          <p className="text-sm text-muted-foreground">
                            Version {model.model_version} • {model.training_data_size} samples
                          </p>
                        </div>
                        <Badge variant="outline">
                          Last trained: {new Date(model.last_trained).toLocaleDateString()}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="font-medium">Accuracy</p>
                          <p>{(model.accuracy_score * 100).toFixed(1)}%</p>
                        </div>
                        <div>
                          <p className="font-medium">Precision</p>
                          <p>{(model.precision_score * 100).toFixed(1)}%</p>
                        </div>
                        <div>
                          <p className="font-medium">Recall</p>
                          <p>{(model.recall_score * 100).toFixed(1)}%</p>
                        </div>
                        <div>
                          <p className="font-medium">F1 Score</p>
                          <p>{(model.f1_score * 100).toFixed(1)}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {(!systemHealth?.modelPerformance || systemHealth.modelPerformance.length === 0) && (
                    <p className="text-center text-muted-foreground py-4">No model performance data available</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AISystemMonitoring;