import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { 
  Globe, 
  Languages, 
  MapPin, 
  Settings, 
  Check, 
  X, 
  RefreshCw, 
  Download, 
  Upload, 
  Flag, 
  Navigation, 
  Search, 
  Filter, 
  Eye, 
  EyeOff, 
  Volume2, 
  VolumeX, 
  Bell, 
  BellOff, 
  Calendar, 
  Clock, 
  TrendingUp, 
  Users, 
  Shield, 
  Info, 
  AlertTriangle, 
  Zap, 
  Wifi, 
  WifiOff, 
  Loader2,
  ChevronDown,
  ChevronRight,
  Globe2,
  Map,
  Compass,
  Home,
  Building,
  TreePine,
  Factory,
  Droplets,
  Heart,
  Star,
  MessageSquare
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";

const MultiCountryLanguageFeatures = () => {
  const queryClient = useQueryClient();
  const { user, updateUser } = useAuth();
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(user?.country || "RW");
  const [selectedLanguage, setSelectedLanguage] = useState(user?.language || "en");
  const [autoDetectCountry, setAutoDetectCountry] = useState(user?.auto_detect_country || true);
  const [autoDetectLanguage, setAutoDetectLanguage] = useState(user?.auto_detect_language || true);
  const [timezone, setTimezone] = useState(user?.timezone || "Africa/Kigali");
  const [dateFormat, setDateFormat] = useState(user?.date_format || "DD/MM/YYYY");
  const [timeFormat, setTimeFormat] = useState(user?.time_format || "24h");
  const [currency, setCurrency] = useState(user?.currency || "RWF");

  // Available countries with their services
  const countries = [
    {
      code: "RW",
      name: "Rwanda",
      flag: "🇷🇼",
      currency: "RWF",
      timezone: "Africa/Kigali",
      languages: ["en", "rw", "fr"],
      services: {
        emergency: "112",
        police: "113",
        ambulance: "912",
        fire: "111",
        environmental_hotline: "3333",
        waste_management: "3000",
        forestry_department: "788"
      },
      features: {
        waste_reporting: true,
        tree_planting: true,
        pollution_monitoring: true,
        community_events: true,
        emergency_alerts: true,
        mobile_app: true,
        sms_notifications: true,
        offline_mode: true
      }
    },
    {
      code: "KE",
      name: "Kenya",
      flag: "🇰🇪",
      currency: "KES",
      timezone: "Africa/Nairobi",
      languages: ["en", "sw"],
      services: {
        emergency: "999",
        police: "999",
        ambulance: "999",
        fire: "999",
        environmental_hotline: "0800 724 365",
        waste_management: "0706 999 000",
        forestry_department: "+254 20 274 3000"
      },
      features: {
        waste_reporting: true,
        tree_planting: true,
        pollution_monitoring: true,
        community_events: true,
        emergency_alerts: true,
        mobile_app: true,
        sms_notifications: true,
        offline_mode: true
      }
    },
    {
      code: "UG",
      name: "Uganda",
      flag: "🇺🇬",
      currency: "UGX",
      timezone: "Africa/Kampala",
      languages: ["en", "sw"],
      services: {
        emergency: "999",
        police: "999",
        ambulance: "999",
        fire: "999",
        environmental_hotline: "0800 123 456",
        waste_management: "0800 123 456",
        forestry_department: "+256 414 236 923"
      },
      features: {
        waste_reporting: true,
        tree_planting: true,
        pollution_monitoring: true,
        community_events: true,
        emergency_alerts: true,
        mobile_app: true,
        sms_notifications: true,
        offline_mode: true
      }
    },
    {
      code: "TZ",
      name: "Tanzania",
      flag: "🇹🇿",
      currency: "TZS",
      timezone: "Africa/Dar_es_Salaam",
      languages: ["en", "sw"],
      services: {
        emergency: "999",
        police: "999",
        ambulance: "999",
        fire: "999",
        environmental_hotline: "0800 110 012",
        waste_management: "0800 110 012",
        forestry_department: "+255 22 246 5411"
      },
      features: {
        waste_reporting: true,
        tree_planting: true,
        pollution_monitoring: true,
        community_events: true,
        emergency_alerts: true,
        mobile_app: true,
        sms_notifications: true,
        offline_mode: true
      }
    },
    {
      code: "NG",
      name: "Nigeria",
      flag: "🇳🇬",
      currency: "NGN",
      timezone: "Africa/Lagos",
      languages: ["en", "ha", "yo", "ig"],
      services: {
        emergency: "112",
        police: "112",
        ambulance: "112",
        fire: "112",
        environmental_hotline: "0800 725 8643",
        waste_management: "0800 725 8643",
        forestry_department: "+234 9 523 0403"
      },
      features: {
        waste_reporting: true,
        tree_planting: true,
        pollution_monitoring: true,
        community_events: true,
        emergency_alerts: true,
        mobile_app: true,
        sms_notifications: true,
        offline_mode: true
      }
    },
    {
      code: "ZA",
      name: "South Africa",
      flag: "🇿🇦",
      currency: "ZAR",
      timezone: "Africa/Johannesburg",
      languages: ["en", "af", "zu", "xh", "st"],
      services: {
        emergency: "10177",
        police: "10111",
        ambulance: "10177",
        fire: "10111",
        environmental_hotline: "0800 205 0000",
        waste_management: "0800 205 0000",
        forestry_department: "+27 12 347 0000"
      },
      features: {
        waste_reporting: true,
        tree_planting: true,
        pollution_monitoring: true,
        community_events: true,
        emergency_alerts: true,
        mobile_app: true,
        sms_notifications: true,
        offline_mode: true
      }
    }
  ];

  // Available languages
  const languages = [
    { code: "en", name: "English", flag: "🇬🇧" },
    { code: "rw", name: "Kinyarwanda", flag: "🇷🇼" },
    { code: "fr", name: "Français", flag: "🇫🇷" },
    { code: "sw", name: "Kiswahili", flag: "🇰🇪" },
    { code: "ha", name: "Hausa", flag: "🇳🇬" },
    { code: "yo", name: "Yoruba", flag: "🇳🇬" },
    { code: "ig", name: "Igbo", flag: "🇳🇬" },
    { code: "af", name: "Afrikaans", flag: "🇿🇦" },
    { code: "zu", name: "Zulu", flag: "🇿🇦" },
    { code: "xh", name: "Xhosa", flag: "🇿🇦" },
    { code: "st", name: "Sesotho", flag: "🇿🇦" }
  ];

  // Fetch user location data
  const { data: locationData, isLoading: locationLoading } = useQuery({
    queryKey: ['user-location'],
    queryFn: async () => {
      try {
        const response = await api.get('/user/location');
        return response.data;
      } catch (error) {
        // Fallback mock data
        return {
          detected_country: "RW",
          detected_language: "en",
          detected_timezone: "Africa/Kigali",
          ip_address: "197.255.126.10",
          city: "Kigali",
          region: "Kigali City",
          isp: "Rwanda Telecom"
        };
      }
    }
  });

  // Fetch country-specific services
  const { data: countryServices, isLoading: servicesLoading } = useQuery({
    queryKey: ['country-services', selectedCountry],
    queryFn: async () => {
      try {
        const response = await api.get(`/countries/${selectedCountry}/services`);
        return response.data;
      } catch (error) {
        // Return services from countries data
        const country = countries.find(c => c.code === selectedCountry);
        return country?.services || {};
      }
    }
  });

  // Update user preferences mutation
  const updatePreferences = useMutation({
    mutationFn: async (preferences: any) => {
      return api.put('/user/preferences', preferences);
    },
    onSuccess: (data) => {
      updateUser(data.user);
      queryClient.invalidateQueries({ queryKey: ['user-location'] });
      setSettingsDialogOpen(false);
      toast({
        title: "Preferences Updated",
        description: "Your language and country preferences have been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update preferences. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Auto-detect country and language
  const autoDetectSettings = () => {
    if (locationData?.detected_country && autoDetectCountry) {
      setSelectedCountry(locationData.detected_country);
    }
    if (locationData?.detected_language && autoDetectLanguage) {
      setSelectedLanguage(locationData.detected_language);
    }
    if (locationData?.detected_timezone) {
      setTimezone(locationData.detected_timezone);
    }
  };

  // Apply settings
  const handleApplySettings = () => {
    updatePreferences.mutate({
      country: selectedCountry,
      language: selectedLanguage,
      auto_detect_country: autoDetectCountry,
      auto_detect_language: autoDetectLanguage,
      timezone,
      date_format: dateFormat,
      time_format: timeFormat,
      currency
    });
  };

  // Get current country data
  const getCurrentCountry = () => {
    return countries.find(c => c.code === selectedCountry) || countries[0];
  };

  // Get current language data
  const getCurrentLanguage = () => {
    return languages.find(l => l.code === selectedLanguage) || languages[0];
  };

  // Auto-detect on mount
  useEffect(() => {
    if (locationData) {
      autoDetectSettings();
    }
  }, [locationData]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Multi-Country & Language Features</h2>
          <p className="text-muted-foreground">
            Select your country and language for localized services
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={autoDetectSettings}>
            <Navigation className="w-4 h-4 mr-2" />
            Auto-Detect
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
                <DialogTitle>Country & Language Settings</DialogTitle>
                <DialogDescription>
                  Configure your regional and language preferences
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Country Selection */}
                <div className="space-y-3">
                  <Label>Country</Label>
                  <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your country" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map((country) => (
                        <SelectItem key={country.code} value={country.code}>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{country.flag}</span>
                            <div>
                              <div className="font-medium">{country.name}</div>
                              <div className="text-sm text-muted-foreground">{country.code}</div>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex items-center space-x-2">
                    <Switch 
                      checked={autoDetectCountry}
                      onCheckedChange={setAutoDetectCountry}
                    />
                    <Label className="text-sm">Auto-detect country</Label>
                  </div>
                </div>

                {/* Language Selection */}
                <div className="space-y-3">
                  <Label>Language</Label>
                  <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your language" />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.map((language) => (
                        <SelectItem key={language.code} value={language.code}>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{language.flag}</span>
                            <div>
                              <div className="font-medium">{language.name}</div>
                              <div className="text-sm text-muted-foreground">{language.code}</div>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex items-center space-x-2">
                    <Switch 
                      checked={autoDetectLanguage}
                      onCheckedChange={setAutoDetectLanguage}
                    />
                    <Label className="text-sm">Auto-detect language</Label>
                  </div>
                </div>

                {/* Regional Settings */}
                <div className="space-y-3">
                  <Label>Regional Settings</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Timezone</Label>
                      <Select value={timezone} onValueChange={setTimezone}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {countries.map((country) => (
                            <SelectItem key={country.timezone} value={country.timezone}>
                              {country.timezone}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Currency</Label>
                      <Select value={currency} onValueChange={setCurrency}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {countries.map((country) => (
                            <SelectItem key={country.currency} value={country.currency}>
                              {country.currency}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Format Settings */}
                <div className="space-y-3">
                  <Label>Display Settings</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Date Format</Label>
                      <Select value={dateFormat} onValueChange={setDateFormat}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                          <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                          <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Time Format</Label>
                      <Select value={timeFormat} onValueChange={setTimeFormat}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="24h">24-hour</SelectItem>
                          <SelectItem value="12h">12-hour</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setSettingsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleApplySettings} disabled={updatePreferences.isPending}>
                  {updatePreferences.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Apply Settings
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Current Selection Display */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Current Country
            </CardTitle>
            <CardDescription>
              Your selected country and available services
            </CardDescription>
          </CardHeader>
          <CardContent>
            {locationLoading ? (
              <Skeleton className="h-32" />
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{getCurrentCountry().flag}</span>
                  <div>
                    <div className="text-xl font-bold">{getCurrentCountry().name}</div>
                    <div className="text-sm text-muted-foreground">{getCurrentCountry().code}</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>{timezone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe2 className="w-4 h-4 text-muted-foreground" />
                    <span>{currency}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Auto-detection</span>
                    <Badge variant={autoDetectCountry ? "default" : "secondary"}>
                      {autoDetectCountry ? "Enabled" : "Disabled"}
                    </Badge>
                  </div>
                  {locationData?.detected_country && (
                    <div className="text-sm text-muted-foreground">
                      Detected: {locationData.detected_country} via IP {locationData.ip_address}
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Languages className="w-5 h-5" />
              Language Settings
            </CardTitle>
            <CardDescription>
              Your selected language and display preferences
            </CardDescription>
          </CardHeader>
          <CardContent>
            {locationLoading ? (
              <Skeleton className="h-32" />
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{getCurrentLanguage().flag}</span>
                  <div>
                    <div className="text-xl font-bold">{getCurrentLanguage().name}</div>
                    <div className="text-sm text-muted-foreground">{getCurrentLanguage().code}</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>{dateFormat}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>{timeFormat}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Auto-detection</span>
                    <Badge variant={autoDetectLanguage ? "default" : "secondary"}>
                      {autoDetectLanguage ? "Enabled" : "Disabled"}
                    </Badge>
                  </div>
                  {locationData?.detected_language && (
                    <div className="text-sm text-muted-foreground">
                      Detected: {languages.find(l => l.code === locationData.detected_language)?.name}
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="services" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="services">Country Services</TabsTrigger>
          <TabsTrigger value="features">Available Features</TabsTrigger>
          <TabsTrigger value="regional">Regional Content</TabsTrigger>
        </TabsList>

        {/* Country Services Tab */}
        <TabsContent value="services" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5" />
                Emergency & Environmental Services
              </CardTitle>
              <CardDescription>
                Important contact numbers for {getCurrentCountry().name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {servicesLoading ? (
                <Skeleton className="h-32" />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-red-600 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      Emergency Services
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Emergency:</span>
                        <span className="font-mono font-bold">{countryServices?.emergency}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Police:</span>
                        <span className="font-mono font-bold">{countryServices?.police}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Ambulance:</span>
                        <span className="font-mono font-bold">{countryServices?.ambulance}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Fire:</span>
                        <span className="font-mono font-bold">{countryServices?.fire}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h3 className="font-semibold text-green-600 flex items-center gap-2">
                      <TreePine className="w-4 h-4" />
                      Environmental Services
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Environmental Hotline:</span>
                        <span className="font-mono font-bold">{countryServices?.environmental_hotline}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Waste Management:</span>
                        <span className="font-mono font-bold">{countryServices?.waste_management}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Forestry Department:</span>
                        <span className="font-mono font-bold">{countryServices?.forestry_department}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Available Features Tab */}
        <TabsContent value="features" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5" />
                Available Features in {getCurrentCountry().name}
              </CardTitle>
              <CardDescription>
                Platform features available in your region
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {Object.entries(getCurrentCountry().features).map(([feature, available]) => (
                  <div key={feature} className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className={`p-2 rounded-lg ${
                      available ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {available ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="font-medium capitalize">{feature.replace(/_/g, ' ')}</div>
                      <div className="text-sm text-muted-foreground">
                        {available ? 'Available' : 'Not Available'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Regional Content Tab */}
        <TabsContent value="regional" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Local News & Updates */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Regional Updates
                </CardTitle>
                <CardDescription>
                  Local environmental news and updates for {getCurrentCountry().name}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      title: "National Tree Planting Initiative",
                      description: "Government launches nationwide tree planting program",
                      date: "2024-03-15",
                      category: "policy"
                    },
                    {
                      title: "Plastic Ban Extended",
                      description: "Single-use plastics ban extended to include more items",
                      date: "2024-03-10",
                      category: "regulation"
                    },
                    {
                      title: "Community Cleanup Success",
                      description: "Recent community cleanup removes 5 tons of waste",
                      date: "2024-03-08",
                      category: "community"
                    }
                  ].map((update, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <h3 className="font-medium text-sm">{update.title}</h3>
                          <p className="text-xs text-muted-foreground mt-1">{update.description}</p>
                          <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(update.date).toLocaleDateString()}</span>
                            <Badge variant="outline" className="ml-auto">
                              {update.category}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Local Events & Activities */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Local Activities
                </CardTitle>
                <CardDescription>
                  Environmental events and activities in your area
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      title: "Kigali Cleanup Day",
                      description: "Join community members for city-wide cleanup",
                      date: "2024-04-05",
                      location: "Kigali City Center",
                      participants: 234
                    },
                    {
                      title: "Tree Planting Workshop",
                      description: "Learn proper tree planting techniques",
                      date: "2024-04-12",
                      location: "Kigali Botanical Garden",
                      participants: 45
                    },
                    {
                      title: "Environmental Awareness Campaign",
                      description: "Educational campaign about recycling",
                      date: "2024-04-18",
                      location: "Various Locations",
                      participants: 500
                    }
                  ].map((event, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <h3 className="font-medium text-sm">{event.title}</h3>
                          <p className="text-xs text-muted-foreground mt-1">{event.description}</p>
                          <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(event.date).toLocaleDateString()}</span>
                            <MapPin className="w-3 h-3" />
                            <span>{event.location}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Users className="w-3 h-3" />
                            <span>{event.participants}</span>
                          </div>
                          <Button variant="outline" size="sm">
                            Join
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MultiCountryLanguageFeatures;
