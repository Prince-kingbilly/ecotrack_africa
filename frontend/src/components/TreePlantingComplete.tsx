import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tree, MapPin, TrendingUp, Users, Leaf } from 'lucide-react';

const API_BASE = 'http://localhost:3002/api';

const TREE_SPECIES = [
  'Oak', 'Pine', 'Eucalyptus', 'Mango', 'Bamboo', 'Acacia', 'Baobab', 'Neem', 'Maple', 'Cedar'
];

const HEALTH_STATUS = ['healthy', 'stressed', 'diseased', 'dead'];

interface TreeData {
  id: string;
  species: string;
  location: string;
  coordinates?: { latitude: number; longitude: number };
  height: number;
  health_status: string;
  notes: string;
  planting_date: string;
  estimated_co2_offset: number;
  created_at: string;
}

interface TreeStats {
  total: number;
  stats: {
    by_species: Record<string, number>;
    by_health: Record<string, number>;
    avg_height: number;
    total_co2_offset: number;
  };
}

interface LeaderboardEntry {
  rank: number;
  display_name: string;
  trees_planted: number;
  total_co2: number;
}

// Helper function to get auth token
const getAuthToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
  }
  return null;
};

// Helper function to make authenticated API calls
const apiCall = async (url: string, options: any = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  };
  
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers
  });
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }
  
  return response.json();
};

export default function TreePlantingComplete() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('plant');
  
  // Form state
  const [formData, setFormData] = useState({
    species: '',
    location: '',
    latitude: '',
    longitude: '',
    height: '',
    health_status: 'healthy',
    notes: ''
  });

  // Get user's trees
  const {
    data: treesData,
    isLoading: treesLoading,
    error: treesError
  } = useQuery({
    queryKey: ['user-trees'],
    queryFn: () => apiCall('/trees'),
    staleTime: 5 * 60 * 1000
  });

  // Get tree statistics
  const {
    data: statsData,
    isLoading: statsLoading
  } = useQuery({
    queryKey: ['tree-stats'],
    queryFn: () => apiCall('/trees/total'),
    staleTime: 5 * 60 * 1000
  });

  // Get leaderboard
  const {
    data: leaderboardData,
    isLoading: leaderboardLoading
  } = useQuery({
    queryKey: ['tree-leaderboard'],
    queryFn: () => apiCall('/trees/leaderboard'),
    staleTime: 5 * 60 * 1000
  });

  // Plant tree mutation
  const plantTreeMutation = useMutation({
    mutationFn: (treeData: any) => apiCall('/trees', {
      method: 'POST',
      body: JSON.stringify(treeData)
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-trees'] });
      queryClient.invalidateQueries({ queryKey: ['tree-stats'] });
      queryClient.invalidateQueries({ queryKey: ['tree-leaderboard'] });
      // Reset form
      setFormData({
        species: '',
        location: '',
        latitude: '',
        longitude: '',
        height: '',
        health_status: 'healthy',
        notes: ''
      });
      alert('Tree planted successfully! ');
    },
    onError: (error: any) => {
      alert(`Failed to plant tree: ${error.message}`);
    }
  });

  // Update tree mutation
  const updateTreeMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => apiCall(`/trees/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-trees'] });
      queryClient.invalidateQueries({ queryKey: ['tree-stats'] });
    },
    onError: (error: any) => {
      alert(`Failed to update tree: ${error.message}`);
    }
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePlantTree = (e: React.FormEvent) => {
    e.preventDefault();
    
    const treeData = {
      species: formData.species,
      location: formData.location,
      coordinates: formData.latitude && formData.longitude ? {
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude)
      } : null,
      height: parseInt(formData.height) || 0,
      health_status: formData.health_status,
      notes: formData.notes
    };

    plantTreeMutation.mutate(treeData);
  };

  const handleUpdateTree = (treeId: string, updates: any) => {
    updateTreeMutation.mutate({ id: treeId, data: updates });
  };

  const trees = treesData?.data || [];
  const stats = statsData?.stats;
  const leaderboard = leaderboardData?.leaderboard || [];

  if (treesError) {
    return (
      <div className="container mx-auto p-6">
        <Card className="border-red-200">
          <CardContent className="p-6">
            <div className="text-red-600">
              <p>Error loading tree data. Please make sure you're logged in.</p>
              <p className="text-sm mt-2">Check your browser console for more details.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-green-800 flex items-center gap-2">
            <Tree className="w-8 h-8" />
            Tree Planting System
          </h1>
          <p className="text-gray-600 mt-2">Plant and track trees for a greener future</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="plant">Plant Tree</TabsTrigger>
          <TabsTrigger value="my-trees">My Trees</TabsTrigger>
          <TabsTrigger value="statistics">Statistics</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
        </TabsList>

        <TabsContent value="plant" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Leaf className="w-5 h-5" />
                Plant a New Tree
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePlantTree} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="species">Tree Species</Label>
                    <Select value={formData.species} onValueChange={(value) => handleInputChange('species', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select species" />
                      </SelectTrigger>
                      <SelectContent>
                        {TREE_SPECIES.map(species => (
                          <SelectItem key={species} value={species}>{species}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      placeholder="e.g., Community Garden, Kigali"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="latitude">Latitude (optional)</Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="0.000001"
                      value={formData.latitude}
                      onChange={(e) => handleInputChange('latitude', e.target.value)}
                      placeholder="e.g., -1.9441"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="longitude">Longitude (optional)</Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="0.000001"
                      value={formData.longitude}
                      onChange={(e) => handleInputChange('longitude', e.target.value)}
                      placeholder="e.g., 30.0619"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="height">Height (cm)</Label>
                    <Input
                      id="height"
                      type="number"
                      value={formData.height}
                      onChange={(e) => handleInputChange('height', e.target.value)}
                      placeholder="e.g., 150"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="health_status">Health Status</Label>
                    <Select value={formData.health_status} onValueChange={(value) => handleInputChange('health_status', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {HEALTH_STATUS.map(status => (
                          <SelectItem key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="notes">Notes (optional)</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    placeholder="Any additional notes about this tree..."
                    rows={3}
                  />
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full bg-green-600 hover:bg-green-700"
                  disabled={plantTreeMutation.isPending}
                >
                  {plantTreeMutation.isPending ? 'Planting...' : 'Plant Tree'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="my-trees" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tree className="w-5 h-5" />
                My Trees ({trees.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {treesLoading ? (
                <div className="text-center py-8">Loading your trees...</div>
              ) : trees.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Tree className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No trees planted yet. Start by planting your first tree!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {trees.map((tree: TreeData) => (
                    <Card key={tree.id} className="border-green-200">
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <div className="flex justify-between items-start">
                            <h3 className="font-semibold text-green-800">{tree.species}</h3>
                            <Badge variant={tree.health_status === 'healthy' ? 'default' : 'secondary'}>
                              {tree.health_status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <MapPin className="w-4 h-4" />
                            {tree.location}
                          </div>
                          <div className="text-sm space-y-1">
                            <p>Height: {tree.height}cm</p>
                            <p>CO2 Offset: {tree.estimated_co2_offset}kg/year</p>
                            <p>Planted: {new Date(tree.planting_date).toLocaleDateString()}</p>
                          </div>
                          {tree.notes && (
                            <p className="text-sm text-gray-600 italic">{tree.notes}</p>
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

        <TabsContent value="statistics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Tree className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">{stats?.total || 0}</div>
                <div className="text-sm text-gray-600">Total Trees</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <TrendingUp className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <div className="text-2xl font-bold">{stats?.avg_height || 0}cm</div>
                <div className="text-sm text-gray-600">Average Height</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <Leaf className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">{stats?.total_co2_offset || 0}kg</div>
                <div className="text-sm text-gray-600">CO2 Offset</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <Users className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                <div className="text-2xl font-bold">{Object.keys(stats?.by_species || {}).length}</div>
                <div className="text-sm text-gray-600">Species Types</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Trees by Species</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(stats?.by_species || {}).map(([species, count]) => (
                    <div key={species} className="flex justify-between">
                      <span className="capitalize">{species}</span>
                      <Badge variant="outline">{count}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Trees by Health Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(stats?.by_health || {}).map(([status, count]) => (
                    <div key={status} className="flex justify-between">
                      <span className="capitalize">{status}</span>
                      <Badge variant={status === 'healthy' ? 'default' : 'secondary'}>
                        {count}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Tree Planting Leaderboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              {leaderboardLoading ? (
                <div className="text-center py-8">Loading leaderboard...</div>
              ) : leaderboard.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No trees planted yet. Be the first to plant!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {leaderboard.map((entry: LeaderboardEntry) => (
                    <div key={entry.user_id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center font-bold text-green-800">
                          {entry.rank}
                        </div>
                        <div>
                          <div className="font-semibold">{entry.display_name}</div>
                          <div className="text-sm text-gray-600">{entry.trees_planted} trees planted</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-green-600">{entry.total_co2}kg CO2</div>
                        <div className="text-sm text-gray-600">offset per year</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
