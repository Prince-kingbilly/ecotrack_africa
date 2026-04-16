import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import PollutionMap from "@/components/PollutionMap";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Map, Activity, TrendingUp, Filter, Download, Share2 } from "lucide-react";
import api from "@/lib/api";

const PollutionMapPage = () => {
  const [mapEnabled, setMapEnabled] = useState(true);

  // Fetch statistics from API
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['pollution-stats'],
    queryFn: async () => {
      try {
        const result = await api.get('/reports/pollution/stats') as any;
        return result.stats;
      } catch (error) {
        console.log('Using mock stats data');
        return {
          totalIncidents: 127,
          criticalIncidents: 8,
          highSeverity: 23,
          mediumSeverity: 45,
          lowSeverity: 51,
          activeIncidents: 89,
          resolvedIncidents: 38
        };
      }
    },
    staleTime: 30_000,
  });

  const stats = statsData || {
    totalIncidents: 127,
    criticalIncidents: 8,
    highSeverity: 23,
    mediumSeverity: 45,
    lowSeverity: 51,
    activeIncidents: 89,
    resolvedIncidents: 38
  };

  const recentIncidents = [
    {
      id: 1,
      type: 'Air Pollution',
      severity: 'Critical',
      location: 'Kigali, Rwanda',
      time: '2 hours ago',
      status: 'Active'
    },
    {
      id: 2,
      type: 'Water Contamination',
      severity: 'High',
      location: 'Nairobi, Kenya',
      time: '5 hours ago',
      status: 'Investigating'
    },
    {
      id: 3,
      type: 'Chemical Spill',
      severity: 'Critical',
      location: 'Dar es Salaam, Tanzania',
      time: '6 hours ago',
      status: 'Emergency'
    },
    {
      id: 4,
      type: 'Soil Pollution',
      severity: 'Medium',
      location: 'Accra, Ghana',
      time: '1 day ago',
      status: 'Monitoring'
    }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Critical': return 'bg-red-600';
      case 'High': return 'bg-orange-600';
      case 'Medium': return 'bg-amber-600';
      case 'Low': return 'bg-lime-600';
      default: return 'bg-gray-600';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-red-100 text-red-800';
      case 'Emergency': return 'bg-red-100 text-red-800';
      case 'Investigating': return 'bg-orange-100 text-orange-800';
      case 'Monitoring': return 'bg-blue-100 text-blue-800';
      case 'Resolved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Pollution Map</h1>
              <p className="text-gray-600 mt-1">
                Visual representation of pollution incidents and environmental hotspots
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export Data
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="w-4 h-4 mr-2" />
                Share Map
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Map Area */}
          <div className="lg:col-span-3">
            <Card className="h-[600px]">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Map className="w-5 h-5" />
                    Interactive Pollution Map
                  </CardTitle>
                  <Button
                    onClick={() => setMapEnabled(!mapEnabled)}
                    variant={mapEnabled ? "default" : "outline"}
                    size="sm"
                  >
                    {mapEnabled ? (
                      <>
                        <Map className="w-4 h-4 mr-2" />
                        Disable Map View
                      </>
                    ) : (
                      <>
                        <Map className="w-4 h-4 mr-2" />
                        Enable Map View
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {mapEnabled ? (
                  <PollutionMap />
                ) : (
                  <div className="h-[500px] flex items-center justify-center bg-gray-100">
                    <div className="text-center">
                      <Map className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                      <h3 className="text-lg font-semibold text-gray-600 mb-2">Map View Disabled</h3>
                      <p className="text-gray-500 mb-4">
                        Click "Enable Map View" to see pollution incidents on the interactive map
                      </p>
                      <Button onClick={() => setMapEnabled(true)}>
                        <Map className="w-4 h-4 mr-2" />
                        Enable Map View
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Statistics Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Activity className="w-5 h-5" />
                  Overview Statistics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-gray-50 rounded">
                    <div className="text-2xl font-bold text-gray-900">{stats.totalIncidents}</div>
                    <div className="text-xs text-gray-600">Total Incidents</div>
                  </div>
                  <div className="text-center p-3 bg-red-50 rounded">
                    <div className="text-2xl font-bold text-red-600">{stats.criticalIncidents}</div>
                    <div className="text-xs text-gray-600">Critical</div>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded">
                    <div className="text-2xl font-bold text-orange-600">{stats.highSeverity}</div>
                    <div className="text-xs text-gray-600">High Severity</div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded">
                    <div className="text-2xl font-bold text-blue-600">{stats.activeIncidents}</div>
                    <div className="text-xs text-gray-600">Active</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Medium Severity</span>
                    <span className="font-semibold">{stats.mediumSeverity}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Low Severity</span>
                    <span className="font-semibold">{stats.lowSeverity}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Resolved</span>
                    <span className="font-semibold text-green-600">{stats.resolvedIncidents}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Incidents */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="w-5 h-5" />
                  Recent Incidents
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentIncidents.map((incident) => (
                  <div key={incident.id} className="p-3 border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm">{incident.type}</h4>
                        <p className="text-xs text-gray-600">{incident.location}</p>
                      </div>
                      <Badge className={`text-xs ${getSeverityColor(incident.severity)}`}>
                        {incident.severity}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">{incident.time}</span>
                      <Badge className={`text-xs ${getStatusColor(incident.status)}`}>
                        {incident.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Filter className="w-5 h-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Report New Incident
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Download className="w-4 h-4 mr-2" />
                  Download Report
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Analysis
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PollutionMapPage;
