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
import { Switch } from "@/components/ui/switch";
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
  Globe, 
  Settings, 
  Languages, 
  Trophy, 
  Users, 
  TreePine, 
  AlertTriangle, 
  Trash2,
  BarChart3,
  TrendingUp,
  Plus,
  Edit,
  RefreshCw,
  Loader2,
  Eye,
  Calendar,
  Activity,
  CheckCircle2,
  XCircle,
  MapPin,
  Clock,
  Target
} from "lucide-react";

interface Country {
  id: number;
  name: string;
  code: string;
  currency: string;
  timezone: string;
  default_language: string;
  is_active: boolean;
  config?: {
    features?: {
      waste_management: boolean;
      tree_planting: boolean;
      pollution_reporting: boolean;
    };
    regulations?: {
      max_co2_per_tree?: number;
      required_verification: boolean;
    };
  };
  user_count?: number;
  org_count?: number;
  tree_count?: number;
  pollution_count?: number;
  created_at?: string;
  updated_at?: string;
}

interface Language {
  id: number;
  name: string;
  code: string;
  is_active: boolean;
  is_default: boolean;
  countries_count?: number;
  created_at?: string;
}

interface GlobalStats {
  summary: {
    total_countries: number;
    total_users: number;
    total_organizations: number;
    total_trees: number;
    total_pollution_reports: number;
    total_waste_reports: number;
    total_co2_offset: number;
    verified_trees: number;
    resolved_pollution: number;
    resolved_waste: number;
  };
  country_rankings: Array<{
    country_name: string;
    country_code: string;
    user_count: number;
    tree_count: number;
    pollution_count: number;
    waste_count: number;
    co2_offset: number;
    verified_trees: number;
    verification_rate: number;
  }>;
  monthly_trend: Array<{
    month: string;
    trees_planted: number;
    pollution_reports: number;
    waste_reports: number;
    co2_offset: number;
  }>;
}

interface CountryConfig {
  country: Country;
  stats: {
    user_count: number;
    organization_count: number;
    tree_count: number;
    pollution_count: number;
    waste_count: number;
    co2_offset: number;
    verified_trees: number;
    resolved_pollution: number;
    resolved_waste: number;
  };
}

const MultiCountryManagement: React.FC = () => {
  const [showCountryDialog, setShowCountryDialog] = useState(false);
  const [showLanguageDialog, setShowLanguageDialog] = useState(false);
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [selectedCountryConfig, setSelectedCountryConfig] = useState<CountryConfig | null>(null);
  const [editingCountry, setEditingCountry] = useState<Country | null>(null);
  const [countryData, setCountryData] = useState({
    name: '',
    code: '',
    currency: '',
    timezone: '',
    default_language: '',
    is_active: true,
    config: {
      features: {
        waste_management: true,
        tree_planting: true,
        pollution_reporting: true,
      },
      regulations: {
        required_verification: true,
      }
    }
  });
  const [languageData, setLanguageData] = useState({
    name: '',
    code: '',
    is_active: true,
    is_default: false
  });

  const queryClient = useQueryClient();

  // Fetch countries
  const { data: countriesData, isLoading: countriesLoading, refetch: refetchCountries } = useQuery<{ data: Country[] }>({
    queryKey: ['admin-countries'],
    queryFn: async () => {
      const result = await api.get('/admin/countries');
      return result;
    },
    staleTime: 30_000,
  });

  // Fetch languages
  const { data: languagesData, isLoading: languagesLoading, refetch: refetchLanguages } = useQuery<{ data: Language[] }>({
    queryKey: ['admin-languages'],
    queryFn: async () => {
      const result = await api.get('/admin/languages');
      return result;
    },
    staleTime: 60_000,
  });

  // Fetch global stats
  const { data: globalStatsData, isLoading: statsLoading, refetch: refetchStats } = useQuery<GlobalStats>({
    queryKey: ['admin-global-stats'],
    queryFn: async () => {
      const result = await api.get('/admin/global-stats');
      return result;
    },
    staleTime: 60_000,
  });

  const onCreateCountry = async () => {
    try {
      await api.post('/admin/countries', countryData);
      toast({ 
        title: 'Country Created', 
        description: 'Country has been created successfully.' 
      });
      queryClient.invalidateQueries({ queryKey: ['admin-countries'] });
      setShowCountryDialog(false);
      setCountryData({
        name: '',
        code: '',
        currency: '',
        timezone: '',
        default_language: '',
        is_active: true,
        config: {
          features: {
            waste_management: true,
            tree_planting: true,
            pollution_reporting: true,
          },
          regulations: {
            required_verification: true,
          }
        }
      });
    } catch (error: any) {
      toast({ 
        title: 'Error', 
        description: error.message || 'Unable to create country', 
        variant: 'destructive' 
      });
    }
  };

  const onUpdateCountry = async () => {
    if (!editingCountry) return;
    try {
      await api.patch(`/admin/countries/${editingCountry.id}`, countryData);
      toast({ 
        title: 'Country Updated', 
        description: 'Country has been updated successfully.' 
      });
      queryClient.invalidateQueries({ queryKey: ['admin-countries'] });
      setShowCountryDialog(false);
      setEditingCountry(null);
      setCountryData({
        name: '',
        code: '',
        currency: '',
        timezone: '',
        default_language: '',
        is_active: true,
        config: {
          features: {
            waste_management: true,
            tree_planting: true,
            pollution_reporting: true,
          },
          regulations: {
            required_verification: true,
          }
        }
      });
    } catch (error: any) {
      toast({ 
        title: 'Error', 
        description: error.message || 'Unable to update country', 
        variant: 'destructive' 
      });
    }
  };

  const onCreateLanguage = async () => {
    try {
      await api.post('/admin/languages', languageData);
      toast({ 
        title: 'Language Created', 
        description: 'Language has been created successfully.' 
      });
      queryClient.invalidateQueries({ queryKey: ['admin-languages'] });
      setShowLanguageDialog(false);
      setLanguageData({
        name: '',
        code: '',
        is_active: true,
        is_default: false
      });
    } catch (error: any) {
      toast({ 
        title: 'Error', 
        description: error.message || 'Unable to create language', 
        variant: 'destructive' 
      });
    }
  };

  const openEditCountryDialog = (country: Country) => {
    setEditingCountry(country);
    setCountryData({
      name: country.name,
      code: country.code,
      currency: country.currency,
      timezone: country.timezone,
      default_language: country.default_language,
      is_active: country.is_active,
      config: country.config || {
        features: {
          waste_management: true,
          tree_planting: true,
          pollution_reporting: true,
        },
        regulations: {
          required_verification: true,
        }
      }
    });
    setShowCountryDialog(true);
  };

  const openConfigDialog = async (country: Country) => {
    try {
      const result = await api.get(`/admin/country/${country.id}/config`);
      setSelectedCountryConfig(result);
      setShowConfigDialog(true);
    } catch (error: any) {
      toast({ 
        title: 'Error', 
        description: error.message || 'Unable to fetch country config', 
        variant: 'destructive' 
      });
    }
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            <div>
              <CardTitle>Multi-Country Administration</CardTitle>
              <CardDescription>Manage countries, languages, and global configurations</CardDescription>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => refetchCountries()} className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
            <Button onClick={() => setShowCountryDialog(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Add Country
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="countries" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="countries" className="gap-2">
              <Globe className="w-4 h-4" />
              Countries
            </TabsTrigger>
            <TabsTrigger value="languages" className="gap-2">
              <Languages className="w-4 h-4" />
              Languages
            </TabsTrigger>
            <TabsTrigger value="config" className="gap-2">
              <Settings className="w-4 h-4" />
              Configuration
            </TabsTrigger>
            <TabsTrigger value="stats" className="gap-2">
              <Trophy className="w-4 h-4" />
              Global Stats
            </TabsTrigger>
          </TabsList>

          {/* Countries Tab */}
          <TabsContent value="countries" className="mt-4">
            <div className="mb-4">
              <Button onClick={() => setShowLanguageDialog(true)} variant="outline" className="gap-2">
                <Languages className="w-4 h-4" />
                Manage Languages
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Country</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Currency</TableHead>
                    <TableHead>Language</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Users</TableHead>
                    <TableHead>Trees</TableHead>
                    <TableHead>Pollution</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {countriesLoading ? (
                    Array.from({ length: 5 }).map((_, idx) => (
                      <TableRow key={idx}>
                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      </TableRow>
                    ))
                  ) : countriesData?.data?.length ? (
                    countriesData.data.map((country) => (
                      <TableRow key={country.id}>
                        <TableCell className="font-medium">{country.name}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{country.code.toUpperCase()}</Badge>
                        </TableCell>
                        <TableCell>{country.currency}</TableCell>
                        <TableCell>{country.default_language}</TableCell>
                        <TableCell>
                          <Badge className={country.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}>
                            {country.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatNumber(country.user_count || 0)}</TableCell>
                        <TableCell>{formatNumber(country.tree_count || 0)}</TableCell>
                        <TableCell>{formatNumber(country.pollution_count || 0)}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button size="sm" variant="outline" onClick={() => openConfigDialog(country)}>
                              <Eye className="w-3 h-3 mr-1" /> View
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => openEditCountryDialog(country)}>
                              <Edit className="w-3 h-3 mr-1" /> Edit
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-6">
                        No countries configured yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* Languages Tab */}
          <TabsContent value="languages" className="mt-4">
            <div className="mb-4">
              <Button onClick={() => setShowLanguageDialog(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Language
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Language</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Default</TableHead>
                    <TableHead>Countries</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {languagesLoading ? (
                    Array.from({ length: 3 }).map((_, idx) => (
                      <TableRow key={idx}>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                      </TableRow>
                    ))
                  ) : languagesData?.data?.length ? (
                    languagesData.data.map((language) => (
                      <TableRow key={language.id}>
                        <TableCell className="font-medium">{language.name}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{language.code.toUpperCase()}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={language.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}>
                            {language.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {language.is_default && (
                            <Badge className="bg-blue-100 text-blue-700">Default</Badge>
                          )}
                        </TableCell>
                        <TableCell>{formatNumber(language.countries_count || 0)}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-6">
                        No languages configured yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* Configuration Tab */}
          <TabsContent value="config" className="mt-4">
            <div className="text-center py-12 text-muted-foreground">
              <Settings className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">System Configuration</h3>
              <p>Configure system behavior per country and manage global settings.</p>
            </div>
          </TabsContent>

          {/* Global Stats Tab */}
          <TabsContent value="stats" className="mt-4">
            {statsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-48 w-full" />
              </div>
            ) : globalStatsData ? (
              <div className="space-y-6">
                {/* Global Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Globe className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                      <div className="text-2xl font-bold text-blue-600">{formatNumber(globalStatsData.summary.total_countries)}</div>
                      <div className="text-sm text-muted-foreground">Countries</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Users className="w-8 h-8 mx-auto mb-2 text-emerald-600" />
                      <div className="text-2xl font-bold text-emerald-600">{formatNumber(globalStatsData.summary.total_users)}</div>
                      <div className="text-sm text-muted-foreground">Total Users</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <TreePine className="w-8 h-8 mx-auto mb-2 text-green-600" />
                      <div className="text-2xl font-bold text-green-600">{formatNumber(globalStatsData.summary.total_trees)}</div>
                      <div className="text-sm text-muted-foreground">Trees Planted</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Target className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                      <div className="text-2xl font-bold text-purple-600">{formatNumber(globalStatsData.summary.total_co2_offset)} kg</div>
                      <div className="text-sm text-muted-foreground">CO₂ Offset</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Country Rankings */}
                <Card>
                  <CardHeader>
                    <CardTitle>Country Rankings</CardTitle>
                    <CardDescription>Top countries by environmental impact</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Country</TableHead>
                            <TableHead>Users</TableHead>
                            <TableHead>Trees</TableHead>
                            <TableHead>Pollution</TableHead>
                            <TableHead>CO₂ Offset</TableHead>
                            <TableHead>Verification Rate</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {globalStatsData.country_rankings?.length ? (
                            globalStatsData.country_rankings.map((country, index) => (
                              <TableRow key={index}>
                                <TableCell className="font-medium">
                                  <div className="flex items-center gap-2">
                                    <span className="text-lg font-bold text-muted-foreground">#{index + 1}</span>
                                    {country.country_name}
                                  </div>
                                </TableCell>
                                <TableCell>{formatNumber(country.user_count)}</TableCell>
                                <TableCell>{formatNumber(country.tree_count)}</TableCell>
                                <TableCell>{formatNumber(country.pollution_count)}</TableCell>
                                <TableCell>{formatNumber(country.co2_offset)} kg</TableCell>
                                <TableCell>
                                  <span className="text-emerald-600 font-medium">{country.verification_rate}%</span>
                                </TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={6} className="text-center py-6">
                                No ranking data available.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>

                {/* Monthly Global Trend */}
                <Card>
                  <CardHeader>
                    <CardTitle>Global Monthly Trends</CardTitle>
                    <CardDescription>Environmental activities across all countries</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Month</TableHead>
                            <TableHead>Trees Planted</TableHead>
                            <TableHead>Pollution Reports</TableHead>
                            <TableHead>Waste Reports</TableHead>
                            <TableHead>CO₂ Offset</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {globalStatsData.monthly_trend?.length ? (
                            globalStatsData.monthly_trend.map((trend, index) => (
                              <TableRow key={index}>
                                <TableCell>{trend.month}</TableCell>
                                <TableCell>{formatNumber(trend.trees_planted)}</TableCell>
                                <TableCell>{formatNumber(trend.pollution_reports)}</TableCell>
                                <TableCell>{formatNumber(trend.waste_reports)}</TableCell>
                                <TableCell>{formatNumber(trend.co2_offset)} kg</TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={5} className="text-center py-6">
                                No trend data available.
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
        </Tabs>

        {/* Add/Edit Country Dialog */}
        <Dialog open={showCountryDialog} onOpenChange={setShowCountryDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingCountry ? 'Edit Country' : 'Add New Country'}</DialogTitle>
              <DialogDescription>
                {editingCountry ? 'Update country configuration' : 'Configure a new country for the system'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Country Name</label>
                  <Input
                    value={countryData.name}
                    onChange={(e) => setCountryData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="United States"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Country Code</label>
                  <Input
                    value={countryData.code}
                    onChange={(e) => setCountryData(prev => ({ ...prev, code: e.target.value }))}
                    placeholder="US"
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Currency</label>
                  <Input
                    value={countryData.currency}
                    onChange={(e) => setCountryData(prev => ({ ...prev, currency: e.target.value }))}
                    placeholder="USD"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Timezone</label>
                  <Input
                    value={countryData.timezone}
                    onChange={(e) => setCountryData(prev => ({ ...prev, timezone: e.target.value }))}
                    placeholder="UTC-5"
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Default Language</label>
                <Input
                  value={countryData.default_language}
                  onChange={(e) => setCountryData(prev => ({ ...prev, default_language: e.target.value }))}
                  placeholder="English"
                  className="mt-1"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={countryData.is_active}
                  onCheckedChange={(checked) => setCountryData(prev => ({ ...prev, is_active: checked }))}
                />
                <label className="text-sm font-medium">Active Country</label>
              </div>
              <div className="space-y-3">
                <h4 className="text-sm font-medium">Features</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={countryData.config.features.waste_management}
                      onCheckedChange={(checked) => setCountryData(prev => ({
                        ...prev,
                        config: {
                          ...prev.config,
                          features: {
                            ...prev.config.features,
                            waste_management: checked
                          }
                        }
                      }))}
                    />
                    <label className="text-sm">Waste Management</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={countryData.config.features.tree_planting}
                      onCheckedChange={(checked) => setCountryData(prev => ({
                        ...prev,
                        config: {
                          ...prev.config,
                          features: {
                            ...prev.config.features,
                            tree_planting: checked
                          }
                        }
                      }))}
                    />
                    <label className="text-sm">Tree Planting</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={countryData.config.features.pollution_reporting}
                      onCheckedChange={(checked) => setCountryData(prev => ({
                        ...prev,
                        config: {
                          ...prev.config,
                          features: {
                            ...prev.config.features,
                            pollution_reporting: checked
                          }
                        }
                      }))}
                    />
                    <label className="text-sm">Pollution Reporting</label>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="text-sm font-medium">Regulations</h4>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={countryData.config.regulations.required_verification}
                    onCheckedChange={(checked) => setCountryData(prev => ({
                      ...prev,
                      config: {
                        ...prev.config,
                        regulations: {
                          ...prev.config.regulations,
                          required_verification: checked
                        }
                      }
                    }))}
                  />
                  <label className="text-sm">Require Tree Verification</label>
                </div>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => {
                setShowCountryDialog(false);
                setEditingCountry(null);
              }}>
                Cancel
              </Button>
              <Button onClick={editingCountry ? onUpdateCountry : onCreateCountry}>
                {editingCountry ? 'Update Country' : 'Create Country'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Add Language Dialog */}
        <Dialog open={showLanguageDialog} onOpenChange={setShowLanguageDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Language</DialogTitle>
              <DialogDescription>Add a new language to the system</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Language Name</label>
                  <Input
                    value={languageData.name}
                    onChange={(e) => setLanguageData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Spanish"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Language Code</label>
                  <Input
                    value={languageData.code}
                    onChange={(e) => setLanguageData(prev => ({ ...prev, code: e.target.value }))}
                    placeholder="es"
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={languageData.is_active}
                  onCheckedChange={(checked) => setLanguageData(prev => ({ ...prev, is_active: checked }))}
                />
                <label className="text-sm font-medium">Active Language</label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={languageData.is_default}
                  onCheckedChange={(checked) => setLanguageData(prev => ({ ...prev, is_default: checked }))}
                />
                <label className="text-sm font-medium">Default Language</label>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowLanguageDialog(false)}>
                Cancel
              </Button>
              <Button onClick={onCreateLanguage}>
                Create Language
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Country Config Dialog */}
        <Dialog open={showConfigDialog} onOpenChange={setShowConfigDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Country Configuration</DialogTitle>
              <DialogDescription>
                Detailed configuration and statistics for {selectedCountryConfig?.country.name}
              </DialogDescription>
            </DialogHeader>
            {selectedCountryConfig && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Country Name</label>
                    <p className="mt-1">{selectedCountryConfig.country.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Country Code</label>
                    <p className="mt-1">{selectedCountryConfig.country.code}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Users className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                      <div className="text-lg font-bold">{formatNumber(selectedCountryConfig.stats.user_count)}</div>
                      <div className="text-xs text-muted-foreground">Users</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <TreePine className="w-6 h-6 mx-auto mb-2 text-green-600" />
                      <div className="text-lg font-bold">{formatNumber(selectedCountryConfig.stats.tree_count)}</div>
                      <div className="text-xs text-muted-foreground">Trees</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Target className="w-6 h-6 mx-auto mb-2 text-purple-600" />
                      <div className="text-lg font-bold">{formatNumber(selectedCountryConfig.stats.co2_offset)} kg</div>
                      <div className="text-xs text-muted-foreground">CO₂ Offset</div>
                    </CardContent>
                  </Card>
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">System Features</h4>
                  <div className="grid grid-cols-3 gap-2">
                    <Badge className={selectedCountryConfig.country.config?.features?.waste_management ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}>
                      Waste Management: {selectedCountryConfig.country.config?.features?.waste_management ? 'Enabled' : 'Disabled'}
                    </Badge>
                    <Badge className={selectedCountryConfig.country.config?.features?.tree_planting ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}>
                      Tree Planting: {selectedCountryConfig.country.config?.features?.tree_planting ? 'Enabled' : 'Disabled'}
                    </Badge>
                    <Badge className={selectedCountryConfig.country.config?.features?.pollution_reporting ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}>
                      Pollution Reporting: {selectedCountryConfig.country.config?.features?.pollution_reporting ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>
                </div>
              </div>
            )}
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowConfigDialog(false)}>
                Close
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default MultiCountryManagement;
