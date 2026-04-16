import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { 
  Trophy, 
  Star, 
  Award, 
  Target, 
  TrendingUp, 
  Users, 
  Medal, 
  Crown, 
  Zap, 
  Flame, 
  Gem, 
  Gift, 
  Calendar, 
  Clock, 
  CheckCircle, 
  Lock, 
  Unlock, 
  Play, 
  Pause, 
  RefreshCw, 
  Share2, 
  Download, 
  BarChart3, 
  Activity, 
  Heart, 
  ThumbsUp, 
  ThumbsDown, 
  MessageSquare, 
  Eye, 
  MapPin, 
  TreePine, 
  Factory, 
  Droplets, 
  AlertTriangle,
  Loader2,
  Coins,
  Shield,
  Swords,
  Mountain,
  Flag,
  Timer
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";

const RewardsGamification = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [selectedChallenge, setSelectedChallenge] = useState<any>(null);
  const [selectedBadge, setSelectedBadge] = useState<any>(null);
  const [challengeDialogOpen, setChallengeDialogOpen] = useState(false);
  const [badgeDialogOpen, setBadgeDialogOpen] = useState(false);

  // Fetch user points and rewards data
  const { data: userData, isLoading: userLoading } = useQuery({
    queryKey: ['user-rewards'],
    queryFn: async () => {
      try {
        const response = await api.get('/user/rewards');
        return response.data;
      } catch (error) {
        // Fallback mock data
        return {
          points: 2450,
          level: 12,
          level_name: "Eco Warrior",
          experience: 1250,
          next_level_experience: 1500,
          streak_days: 7,
          total_reports: 45,
          trees_planted: 23,
          waste_cleaned: 89,
          community_hours: 156,
          badges: [
            {
              id: 1,
              name: "First Report",
              description: "Submitted your first environmental report",
              icon: "flag",
              earned: true,
              earned_at: "2024-01-15",
              points: 50
            },
            {
              id: 2,
              name: "Tree Hugger",
              description: "Planted 10 trees",
              icon: "tree",
              earned: true,
              earned_at: "2024-02-20",
              points: 200
            },
            {
              id: 3,
              name: "Waste Warrior",
              description: "Cleaned up 50 waste reports",
              icon: "factory",
              earned: true,
              earned_at: "2024-03-10",
              points: 300
            },
            {
              id: 4,
              name: "Pollution Fighter",
              description: "Reported 20 pollution incidents",
              icon: "droplets",
              earned: false,
              points: 250,
              progress: 15,
              required: 20
            },
            {
              id: 5,
              name: "Eco Champion",
              description: "Reached level 15",
              icon: "trophy",
              earned: false,
              points: 500,
              progress: 12,
              required: 15
            }
          ],
          achievements: [
            {
              id: 1,
              title: "Streak Master",
              description: "Maintained a 7-day activity streak",
              type: "streak",
              points: 100,
              unlocked: true
            },
            {
              id: 2,
              title: "Community Hero",
              description: "Participated in 5 community events",
              type: "community",
              points: 300,
              unlocked: true
            },
            {
              id: 3,
              title: "Data Contributor",
              description: "Submitted 100 environmental reports",
              type: "reports",
              points: 500,
              unlocked: false,
              progress: 45,
              required: 100
            }
          ]
        };
      }
    }
  });

  // Fetch challenges
  const { data: challenges, isLoading: challengesLoading } = useQuery({
    queryKey: ['challenges'],
    queryFn: async () => {
      try {
        const response = await api.get('/challenges');
        return response.data;
      } catch (error) {
        // Fallback mock data
        return [
          {
            id: 1,
            title: "Weekend Cleanup Challenge",
            description: "Clean up 5 waste locations this weekend",
            type: "waste",
            difficulty: "medium",
            points_reward: 150,
            time_limit: "48 hours",
            participants: 234,
            max_participants: 500,
            user_participating: false,
            progress: 0,
            target: 5,
            start_date: "2024-04-01T09:00:00Z",
            end_date: "2024-04-03T18:00:00Z",
            rewards: {
              points: 150,
              badge: "Weekend Warrior",
              experience: 100
            }
          },
          {
            id: 2,
            title: "Tree Planting Marathon",
            description: "Plant 10 trees in one week",
            type: "trees",
            difficulty: "hard",
            points_reward: 500,
            time_limit: "7 days",
            participants: 56,
            max_participants: 200,
            user_participating: true,
            progress: 3,
            target: 10,
            start_date: "2024-03-28T00:00:00Z",
            end_date: "2024-04-04T23:59:59Z",
            rewards: {
              points: 500,
              badge: "Tree Planter",
              experience: 300
            }
          },
          {
            id: 3,
            title: "Pollution Reporter",
            description: "Report 3 pollution incidents",
            type: "pollution",
            difficulty: "easy",
            points_reward: 100,
            time_limit: "24 hours",
            participants: 89,
            max_participants: 1000,
            user_participating: true,
            progress: 1,
            target: 3,
            start_date: "2024-04-01T00:00:00Z",
            end_date: "2024-04-02T00:00:00Z",
            rewards: {
              points: 100,
              badge: "Pollution Watcher",
              experience: 50
            }
          },
          {
            id: 4,
            title: "Community Engagement",
            description: "Join 2 community events this month",
            type: "community",
            difficulty: "easy",
            points_reward: 200,
            time_limit: "30 days",
            participants: 145,
            max_participants: 1000,
            user_participating: false,
            progress: 0,
            target: 2,
            start_date: "2024-04-01T00:00:00Z",
            end_date: "2024-04-30T23:59:59Z",
            rewards: {
              points: 200,
              badge: "Community Star",
              experience: 150
            }
          }
        ];
      }
    }
  });

  // Fetch leaderboard
  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: async () => {
      try {
        const response = await api.get('/leaderboard');
        return response.data;
      } catch (error) {
        // Fallback mock data
        return [
          {
            rank: 1,
            user_id: 456,
            username: "EcoChampion",
            avatar: "/avatars/user1.jpg",
            points: 8950,
            level: 25,
            level_name: "Master Guardian",
            badges: 45,
            streak_days: 30,
            change: "+2"
          },
          {
            rank: 2,
            user_id: 789,
            username: "GreenWarrior",
            avatar: "/avatars/user2.jpg",
            points: 8200,
            level: 23,
            level_name: "Senior Protector",
            badges: 38,
            streak_days: 15,
            change: "-1"
          },
          {
            rank: 3,
            user_id: 234,
            username: "NatureLover",
            avatar: "/avatars/user3.jpg",
            points: 7650,
            level: 22,
            level_name: "Senior Protector",
            badges: 35,
            streak_days: 12,
            change: "+1"
          },
          {
            rank: 4,
            user_id: 123,
            username: "EarthHero",
            avatar: "/avatars/user4.jpg",
            points: 7200,
            level: 21,
            level_name: "Elite Guardian",
            badges: 32,
            streak_days: 8,
            change: "+3"
          },
          {
            rank: 5,
            user_id: 567,
            username: "TreePlanter",
            avatar: "/avatars/user5.jpg",
            points: 6800,
            level: 20,
            level_name: "Elite Guardian",
            badges: 28,
            streak_days: 6,
            change: "0"
          },
          {
            rank: 15,
            user_id: user?.id,
            username: user?.username || "You",
            avatar: user?.avatar || "/avatars/default.jpg",
            points: userData?.points || 0,
            level: userData?.level || 1,
            level_name: userData?.level_name || "Beginner",
            badges: userData?.badges?.filter((b: any) => b.earned).length || 0,
            streak_days: userData?.streak_days || 0,
            change: "+5",
            is_current_user: true
          }
        ];
      }
    }
  });

  // Join challenge mutation
  const joinChallenge = useMutation({
    mutationFn: async (challengeId: number) => {
      return api.post(`/challenges/${challengeId}/join`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      toast({
        title: "Challenge Joined",
        description: "You have successfully joined the challenge!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to join challenge. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Leave challenge mutation
  const leaveChallenge = useMutation({
    mutationFn: async (challengeId: number) => {
      return api.post(`/challenges/${challengeId}/leave`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      toast({
        title: "Challenge Left",
        description: "You have left the challenge.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to leave challenge. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleJoinChallenge = (challengeId: number) => {
    joinChallenge.mutate(challengeId);
  };

  const handleLeaveChallenge = (challengeId: number) => {
    leaveChallenge.mutate(challengeId);
  };

  const getChallengeIcon = (type: string) => {
    switch (type) {
      case 'waste': return <Factory className="w-5 h-5" />;
      case 'trees': return <TreePine className="w-5 h-5" />;
      case 'pollution': return <Droplets className="w-5 h-5" />;
      case 'community': return <Users className="w-5 h-5" />;
      default: return <Target className="w-5 h-5" />;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-amber-100 text-amber-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getBadgeIcon = (iconName: string) => {
    switch (iconName) {
      case 'flag': return <Flag className="w-8 h-8" />;
      case 'tree': return <TreePine className="w-8 h-8" />;
      case 'factory': return <Factory className="w-8 h-8" />;
      case 'droplets': return <Droplets className="w-8 h-8" />;
      case 'trophy': return <Trophy className="w-8 h-8" />;
      case 'star': return <Star className="w-8 h-8" />;
      case 'medal': return <Medal className="w-8 h-8" />;
      case 'crown': return <Crown className="w-8 h-8" />;
      default: return <Award className="w-8 h-8" />;
    }
  };

  const formatTimeRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffMs = end.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays} day${diffDays > 1 ? 's' : ''} remaining`;
    if (diffHours > 0) return `${diffHours} hour${diffHours > 1 ? 's' : ''} remaining`;
    return 'Ending soon';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Rewards & Gamification</h2>
          <p className="text-muted-foreground">
            Earn points, unlock badges, and climb the leaderboard
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Gift className="w-4 h-4 mr-2" />
            Redeem Rewards
          </Button>
          <Button variant="outline">
            <Share2 className="w-4 h-4 mr-2" />
            Share Progress
          </Button>
        </div>
      </div>

      {/* User Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Points</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userData?.points?.toLocaleString() || 0}</div>
            <p className="text-xs text-muted-foreground">Level {userData?.level || 1}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Experience</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userData?.experience || 0}</div>
            <p className="text-xs text-muted-foreground">{userData?.next_level_experience - userData?.experience || 0} to next level</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Badges Earned</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userData?.badges?.filter((b: any) => b.earned).length || 0}</div>
            <p className="text-xs text-muted-foreground">Total achievements</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <Flame className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userData?.streak_days || 0} days</div>
            <p className="text-xs text-muted-foreground">Keep it going!</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="points" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="points">Points & Level</TabsTrigger>
          <TabsTrigger value="badges">Badges</TabsTrigger>
          <TabsTrigger value="challenges">Challenges</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
        </TabsList>

        {/* Points & Level Tab */}
        <TabsContent value="points" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Level Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Level Progress
                </CardTitle>
                <CardDescription>
                  Your current level and experience progress
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl font-bold text-primary mb-2">
                    Level {userData?.level || 1}
                  </div>
                  <div className="text-lg font-medium text-muted-foreground mb-4">
                    {userData?.level_name || "Beginner"}
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Experience Progress</span>
                      <span>{userData?.experience || 0} / {userData?.next_level_experience || 100}</span>
                    </div>
                    <Progress 
                      value={((userData?.experience || 0) / (userData?.next_level_experience || 100)) * 100} 
                      className="h-3"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-xl font-bold text-blue-600">
                      {userData?.total_reports || 0}
                    </div>
                    <p className="text-xs text-muted-foreground">Total Reports</p>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-xl font-bold text-green-600">
                      {userData?.trees_planted || 0}
                    </div>
                    <p className="text-xs text-muted-foreground">Trees Planted</p>
                  </div>
                  <div className="text-center p-3 bg-amber-50 rounded-lg">
                    <div className="text-xl font-bold text-amber-600">
                      {userData?.waste_cleaned || 0}
                    </div>
                    <p className="text-xs text-muted-foreground">Waste Cleaned</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-xl font-bold text-purple-600">
                      {userData?.community_hours || 0}
                    </div>
                    <p className="text-xs text-muted-foreground">Community Hours</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Points History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Coins className="w-5 h-5" />
                  Points History
                </CardTitle>
                <CardDescription>
                  Recent points earned and activities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { action: "Waste Report", points: 25, time: "2 hours ago", type: "earned" },
                    { action: "Tree Planted", points: 50, time: "5 hours ago", type: "earned" },
                    { action: "Pollution Report", points: 30, time: "1 day ago", type: "earned" },
                    { action: "Challenge Completed", points: 150, time: "2 days ago", type: "earned" },
                    { action: "Badge Redeemed", points: -200, time: "3 days ago", type: "spent" }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${
                          item.type === 'earned' ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {item.type === 'earned' ? (
                            <ThumbsUp className="w-4 h-4 text-green-600" />
                          ) : (
                            <ThumbsDown className="w-4 h-4 text-red-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{item.action}</p>
                          <p className="text-sm text-muted-foreground">{item.time}</p>
                        </div>
                      </div>
                      <div className={`font-bold ${
                        item.type === 'earned' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {item.type === 'earned' ? '+' : ''}{item.points}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Badges Tab */}
        <TabsContent value="badges" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Your Badges
              </CardTitle>
              <CardDescription>
                Achievements and badges you've earned
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {userData?.badges?.map((badge: any) => (
                  <Card key={badge.id} className={`hover:shadow-md transition-shadow ${
                    !badge.earned ? 'opacity-60' : ''
                  }`}>
                    <CardContent className="p-4 text-center">
                      <div className={`mx-auto mb-3 ${
                        badge.earned ? 'text-yellow-500' : 'text-gray-400'
                      }`}>
                        {getBadgeIcon(badge.icon)}
                      </div>
                      <h3 className="font-semibold mb-1">{badge.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3">{badge.description}</p>
                      <div className="flex items-center justify-between">
                        <Badge variant={badge.earned ? 'default' : 'secondary'}>
                          {badge.earned ? 'Earned' : 'Locked'}
                        </Badge>
                        <span className="text-sm font-medium">{badge.points} pts</span>
                      </div>
                      {badge.earned && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Earned on {new Date(badge.earned_at).toLocaleDateString()}
                        </p>
                      )}
                      {!badge.earned && badge.progress !== undefined && (
                        <div className="mt-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span>Progress</span>
                            <span>{badge.progress}/{badge.required}</span>
                          </div>
                          <Progress 
                            value={(badge.progress / badge.required) * 100} 
                            className="h-2"
                          />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Challenges Tab */}
        <TabsContent value="challenges" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Active Challenges
              </CardTitle>
              <CardDescription>
                Join challenges to earn bonus points and rewards
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {challenges?.map((challenge: any) => (
                  <Card key={challenge.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-lg bg-primary/10">
                              {getChallengeIcon(challenge.type)}
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold">{challenge.title}</h3>
                              <p className="text-sm text-muted-foreground">{challenge.description}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={getDifficultyColor(challenge.difficulty)}>
                                {challenge.difficulty}
                              </Badge>
                              <Badge variant="outline">
                                {challenge.points_reward} pts
                              </Badge>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3 text-sm">
                            <div className="flex items-center gap-1">
                              <Users className="w-4 h-4 text-muted-foreground" />
                              <span>{challenge.participants}/{challenge.max_participants}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4 text-muted-foreground" />
                              <span>{challenge.time_limit}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Timer className="w-4 h-4 text-muted-foreground" />
                              <span>{formatTimeRemaining(challenge.end_date)}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Gift className="w-4 h-4 text-muted-foreground" />
                              <span>{challenge.rewards.badge}</span>
                            </div>
                          </div>

                          {challenge.user_participating && (
                            <div className="mt-3">
                              <div className="flex justify-between text-sm mb-1">
                                <span>Your Progress</span>
                                <span>{challenge.progress}/{challenge.target}</span>
                              </div>
                              <Progress 
                                value={(challenge.progress / challenge.target) * 100} 
                                className="h-2"
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col gap-2">
                          {challenge.user_participating ? (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleLeaveChallenge(challenge.id)}
                              disabled={leaveChallenge.isPending}
                            >
                              <Pause className="w-4 h-4 mr-1" />
                              Leave
                            </Button>
                          ) : (
                            <Button 
                              size="sm"
                              onClick={() => handleJoinChallenge(challenge.id)}
                              disabled={joinChallenge.isPending || challenge.participants >= challenge.max_participants}
                            >
                              <Play className="w-4 h-4 mr-1" />
                              Join
                            </Button>
                          )}
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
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

        {/* Leaderboard Tab */}
        <TabsContent value="leaderboard" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Global Leaderboard
              </CardTitle>
              <CardDescription>
                Top environmental contributors this month
              </CardDescription>
            </CardHeader>
            <CardContent>
              {leaderboardLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 p-3 border rounded-lg">
                      <Skeleton className="w-8 h-8 rounded-full" />
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {leaderboard?.map((entry: any) => (
                    <div key={entry.user_id} className={`flex items-center gap-4 p-3 rounded-lg ${
                      entry.is_current_user ? 'bg-primary/10 border-primary/20' : 'hover:bg-gray-50'
                    }`}>
                      <div className="flex items-center justify-center w-8">
                        {entry.rank <= 3 ? (
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                            entry.rank === 1 ? 'bg-yellow-500' :
                            entry.rank === 2 ? 'bg-gray-400' :
                            'bg-amber-600'
                          }`}>
                            {entry.rank}
                          </div>
                        ) : (
                          <span className="font-bold text-muted-foreground">#{entry.rank}</span>
                        )}
                      </div>
                      
                      <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
                        <img 
                          src={entry.avatar} 
                          alt={entry.username}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{entry.username}</span>
                          {entry.is_current_user && (
                            <Badge variant="default">You</Badge>
                          )}
                          {entry.change && (
                            <span className={`text-sm font-medium ${
                              entry.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {entry.change}
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Level {entry.level} • {entry.level_name}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="font-bold text-lg">{entry.points.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">{entry.badges} badges</div>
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
};

export default RewardsGamification;
