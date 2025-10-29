import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, 
  Flame, 
  Target, 
  Zap,
  ChevronLeft,
  Award,
  TrendingUp,
  CheckCircle2,
  BookOpen,
  Hammer,
  GraduationCap,
  Star,
  Boxes,
  type LucideIcon
} from "lucide-react";

// Icon mapping helper
const iconMap: Record<string, LucideIcon> = {
  Target,
  BookOpen,
  Flame,
  Hammer,
  GraduationCap,
  Star,
  Boxes,
};

function DynamicIcon({ name, className }: { name: string; className?: string }) {
  const Icon = iconMap[name] || Award;
  return <Icon className={className} />;
}
import { useQuery } from "@tanstack/react-query";
import type { UserProgress, Achievement } from "@shared/schema";

export default function ProgressPage() {
  const { data: userProgress, isLoading } = useQuery<UserProgress>({
    queryKey: ["/api/progress"],
  });

  const { data: achievements } = useQuery<Achievement[]>({
    queryKey: ["/api/achievements"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading your progress...</p>
        </div>
      </div>
    );
  }

  const level = userProgress?.level || 1;
  const xp = userProgress?.xp || 0;
  const xpForNextLevel = level * 100;
  const xpProgress = (xp % 100) / xpForNextLevel * 100;

  const stats = [
    {
      icon: CheckCircle2,
      label: "Lessons Completed",
      value: userProgress?.completedLessons.length || 0,
      color: "text-green-600 dark:text-green-500"
    },
    {
      icon: Target,
      label: "Quizzes Passed",
      value: userProgress?.completedQuizzes.length || 0,
      color: "text-blue-600 dark:text-blue-500"
    },
    {
      icon: Trophy,
      label: "Projects Built",
      value: userProgress?.completedProjects.length || 0,
      color: "text-purple-600 dark:text-purple-500"
    },
    {
      icon: Flame,
      label: "Current Streak",
      value: `${userProgress?.currentStreak || 0} days`,
      color: "text-orange-600 dark:text-orange-500"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/learn">
              <Button variant="ghost" data-testid="button-back">
                <ChevronLeft className="w-4 h-4 mr-2" />
                Back to Lessons
              </Button>
            </Link>
            <h1 className="text-xl font-bold">Your Progress</h1>
            <div className="w-24" />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Level & XP Card */}
          <Card className="bg-gradient-to-br from-primary/10 via-background to-chart-2/10 border-primary/20">
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <CardTitle className="text-3xl mb-2 flex items-center gap-3">
                    <Zap className="w-8 h-8 text-primary" />
                    Level {level}
                  </CardTitle>
                  <CardDescription className="text-base">
                    {xp} XP • {xpForNextLevel - (xp % 100)} XP until Level {level + 1}
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="text-lg px-4 py-2">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  {userProgress?.achievements.length || 0} Achievements
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Progress value={xpProgress} className="h-4" data-testid="progress-xp" />
            </CardContent>
          </Card>

          {/* Stats Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
              <Card key={idx} className="hover-elevate" data-testid={`card-stat-${idx}`}>
                <CardHeader className="pb-3">
                  <stat.icon className={`w-8 h-8 mb-2 ${stat.color}`} />
                  <CardDescription className="text-xs">{stat.label}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold" data-testid={`value-stat-${idx}`}>
                    {stat.value}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Streak Calendar */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Flame className="w-6 h-6 text-orange-500" />
                Activity Streak
              </CardTitle>
              <CardDescription>
                Best streak: {userProgress?.longestStreak || 0} days
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 28 }).map((_, idx) => {
                  const isActive = idx >= 28 - (userProgress?.currentStreak || 0);
                  return (
                    <div
                      key={idx}
                      className={`aspect-square rounded-md ${
                        isActive 
                          ? "bg-primary" 
                          : "bg-muted"
                      }`}
                      data-testid={`streak-day-${idx}`}
                    />
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-6 h-6 text-primary" />
                Achievements
              </CardTitle>
              <CardDescription>
                Unlock badges as you progress through your learning journey
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {achievements?.map((achievement) => {
                  const isUnlocked = userProgress?.achievements.includes(achievement.id);
                  return (
                    <div
                      key={achievement.id}
                      className={`text-center space-y-3 p-6 rounded-xl border transition-all ${
                        isUnlocked 
                          ? "border-primary/30 bg-gradient-to-br from-primary/10 to-primary/5 hover-elevate" 
                          : "border-border opacity-60 grayscale"
                      }`}
                      data-testid={`achievement-${achievement.id}`}
                    >
                      <div className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center ${
                        isUnlocked ? "bg-primary/20" : "bg-muted"
                      }`}>
                        <DynamicIcon name={achievement.icon} className={`w-8 h-8 ${isUnlocked ? "text-primary" : "text-muted-foreground"}`} />
                      </div>
                      <h3 className="font-semibold text-base">{achievement.title}</h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {achievement.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Continue Learning CTA */}
          <Card className="bg-gradient-to-br from-primary via-primary/90 to-chart-1 text-primary-foreground border-0">
            <CardHeader>
              <CardTitle className="text-2xl">Keep Learning!</CardTitle>
              <CardDescription className="text-primary-foreground/80">
                You're doing great! Continue your journey to master Java.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/learn">
                <Button variant="secondary" size="lg" className="font-semibold" data-testid="button-continue">
                  Continue Learning
                  <ChevronLeft className="w-4 h-4 ml-2 rotate-180" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
