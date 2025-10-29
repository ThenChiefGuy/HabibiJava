import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  BookOpen, 
  Code, 
  CheckCircle2, 
  Lock, 
  Clock, 
  Trophy,
  Home,
  Flame,
  Target,
  Boxes,
  Rocket,
  type LucideIcon
} from "lucide-react";

// Icon mapping helper
const iconMap: Record<string, LucideIcon> = {
  BookOpen,
  Boxes,
  Rocket,
  Target,
  Flame,
};

function DynamicIcon({ name, className }: { name: string; className?: string }) {
  const Icon = iconMap[name] || BookOpen;
  return <Icon className={className} />;
}
import { useQuery } from "@tanstack/react-query";
import type { Chapter, Lesson, UserProgress } from "@shared/schema";

export default function Learn() {
  const [, setLocation] = useLocation();

  const { data: chapters, isLoading: chaptersLoading } = useQuery<Chapter[]>({
    queryKey: ["/api/chapters"],
  });

  const { data: userProgress } = useQuery<UserProgress>({
    queryKey: ["/api/progress"],
  });

  if (chaptersLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading curriculum...</p>
        </div>
      </div>
    );
  }

  const completedCount = userProgress?.completedLessons.length || 0;
  const totalLessons = chapters?.reduce((acc, ch) => acc + ch.lessons.length, 0) || 0;
  const progressPercent = totalLessons > 0 ? (completedCount / totalLessons) * 100 : 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <Link href="/">
                <Button variant="ghost" size="icon" data-testid="button-home">
                  <Home className="w-5 h-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <Code className="w-6 h-6 text-primary" />
                <span className="text-xl font-bold">Habibi Java</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/progress">
                <Button variant="ghost" size="sm" data-testid="button-progress">
                  <Trophy className="w-4 h-4 mr-2" />
                  Progress
                </Button>
              </Link>
              <Link href="/projects">
                <Button variant="ghost" size="sm" data-testid="button-nav-projects">
                  <Target className="w-4 h-4 mr-2" />
                  Projects
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        {/* Progress Overview */}
        <Card className="mb-12">
          <CardHeader>
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <CardTitle className="text-2xl mb-2">Your Learning Journey</CardTitle>
                <CardDescription>
                  {completedCount} of {totalLessons} lessons completed
                </CardDescription>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="flex items-center gap-2 mb-1">
                    <Flame className="w-5 h-5 text-orange-500" />
                    <span className="text-2xl font-bold">{userProgress?.currentStreak || 0}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Day Streak</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold mb-1 text-primary">
                    Level {userProgress?.level || 1}
                  </div>
                  <p className="text-xs text-muted-foreground">{userProgress?.xp || 0} XP</p>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Overall Progress</span>
                <span className="font-medium">{Math.round(progressPercent)}%</span>
              </div>
              <Progress value={progressPercent} className="h-3" data-testid="progress-overall" />
            </div>
          </CardContent>
        </Card>

        {/* Chapters */}
        <div className="space-y-12">
          {chapters?.map((chapter, chapterIdx) => (
            <div key={chapter.id}>
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <DynamicIcon name={chapter.icon} className="w-6 h-6 text-primary" />
                  </div>
                  <h2 className="text-3xl font-bold" data-testid={`text-chapter-${chapterIdx}`}>
                    {chapter.title}
                  </h2>
                </div>
                <p className="text-muted-foreground ml-[60px]">{chapter.description}</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <ChapterLessons
                  chapterId={chapter.id}
                  lessonIds={chapter.lessons}
                  completedLessons={userProgress?.completedLessons || []}
                  chapterIdx={chapterIdx}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChapterLessons({ 
  chapterId, 
  lessonIds, 
  completedLessons,
  chapterIdx 
}: { 
  chapterId: string; 
  lessonIds: string[]; 
  completedLessons: string[];
  chapterIdx: number;
}) {
  const { data: lessons } = useQuery<Lesson[]>({
    queryKey: ["/api/chapters", chapterId, "lessons"],
  });

  if (!lessons) {
    return lessonIds.map((_, idx) => (
      <Card key={idx} className="animate-pulse">
        <CardHeader>
          <div className="h-4 bg-muted rounded w-3/4" />
        </CardHeader>
        <CardContent>
          <div className="h-3 bg-muted rounded w-full" />
        </CardContent>
      </Card>
    ));
  }

  return lessons.map((lesson, lessonIdx) => {
    const isCompleted = completedLessons.includes(lesson.id);
    const prevCompleted = lessonIdx === 0 || completedLessons.includes(lessons[lessonIdx - 1].id);
    const isLocked = !prevCompleted && !isCompleted;

    return (
      <Link key={lesson.id} href={isLocked ? "#" : `/lesson/${lesson.id}`}>
        <Card 
          className={`hover-elevate transition-all ${isLocked ? 'opacity-60' : ''}`}
          data-testid={`card-lesson-${chapterIdx}-${lessonIdx}`}
        >
          <CardHeader>
            <div className="flex items-start justify-between gap-2 mb-2">
              <Badge variant={isCompleted ? "default" : "secondary"}>
                Lesson {lesson.order}
              </Badge>
              {isCompleted && (
                <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-500" data-testid={`icon-completed-${lesson.id}`} />
              )}
              {isLocked && (
                <Lock className="w-5 h-5 text-muted-foreground" data-testid={`icon-locked-${lesson.id}`} />
              )}
            </div>
            <CardTitle className="text-lg leading-tight">{lesson.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <CardDescription className="line-clamp-2 leading-relaxed">
              {lesson.description}
            </CardDescription>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>{lesson.estimatedMinutes} min</span>
              </div>
              <Badge variant="outline" className="capitalize">
                {lesson.difficulty}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </Link>
    );
  });
}
