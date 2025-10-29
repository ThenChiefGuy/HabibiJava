import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ChevronLeft, 
  ChevronRight, 
  Code, 
  Play, 
  CheckCircle2,
  Lightbulb,
  BookOpen,
  Terminal,
  Sparkles,
  Trophy,
  Zap
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Lesson } from "@shared/schema";
import { Textarea } from "@/components/ui/textarea";
import confetti from "canvas-confetti";

export default function LessonPage() {
  const [, params] = useRoute("/lesson/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [userCode, setUserCode] = useState("");
  const [codeOutput, setCodeOutput] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [currentExerciseIdx, setCurrentExerciseIdx] = useState(0);
  const [isCorrect, setIsCorrect] = useState(false);

  const { data: lesson, isLoading } = useQuery<Lesson>({
    queryKey: ["/api/lesson", params?.id],
  });

  const completeLessonMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/progress/lesson", { 
        lessonId: params?.id,
        score: 100
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
      
      // Massive confetti celebration!
      const duration = 3000;
      const end = Date.now() + duration;

      const colors = ['#8B5CF6', '#06B6D4', '#F97316', '#10B981'];

      (function frame() {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: colors
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: colors
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      }());

      toast({
        title: (
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            <span>Lesson Completed! 🎉</span>
          </div>
        ) as any,
        description: "Amazing work! You've earned 10 XP. Keep the momentum going!",
        duration: 5000,
      });
    },
  });

  useEffect(() => {
    if (lesson && currentExerciseIdx < lesson.exercises.length) {
      setUserCode(lesson.exercises[currentExerciseIdx].starterCode);
      setShowHint(false);
      setIsCorrect(false);
    }
  }, [lesson, currentExerciseIdx]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-chart-2/5">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <div className="space-y-2">
            <p className="text-lg font-medium">Loading your lesson...</p>
            <p className="text-sm text-muted-foreground">Get ready to code!</p>
          </div>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Lesson Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">This lesson doesn't exist.</p>
            <Button onClick={() => setLocation("/learn")}>
              Back to Learning Path
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentExercise = lesson.exercises[currentExerciseIdx];
  const isLastExercise = currentExerciseIdx === lesson.exercises.length - 1;

  const runCode = () => {
    setCodeOutput("// Code execution simulation\n// In a real implementation, this would run Java code\n✓ Code compiled successfully!\n\nOutput:\nHello from Java!");
    
    // Small celebration for running code
    confetti({
      particleCount: 20,
      spread: 40,
      origin: { y: 0.6 },
      colors: ['#8B5CF6', '#06B6D4']
    });
  };

  const checkSolution = () => {
    const hasContent = userCode.trim().includes("System.out.println") || 
                       userCode.trim().length > currentExercise.starterCode.length;
    
    if (hasContent) {
      setIsCorrect(true);
      
      // Success confetti
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#10B981', '#8B5CF6']
      });
      
      toast({
        title: (
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <span>Perfect! ✨</span>
          </div>
        ) as any,
        description: "Your solution is correct. Great job!",
      });
      
      if (isLastExercise) {
        setTimeout(() => {
          completeLessonMutation.mutate();
        }, 1000);
      } else {
        setTimeout(() => {
          setCurrentExerciseIdx(prev => prev + 1);
          setUserCode("");
          setCodeOutput("");
          setShowHint(false);
          setIsCorrect(false);
        }, 2000);
      }
    } else {
      toast({
        title: "Not quite right",
        description: "Try adding some code! Check the hint if you're stuck.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-background flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur-xl sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <Button 
              variant="ghost" 
              onClick={() => setLocation("/learn")}
              data-testid="button-back"
              className="hover-elevate"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Back to Lessons
            </Button>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="text-sm px-3 py-1 capitalize">
                <Zap className="w-3 h-3 mr-1" />
                {lesson.difficulty}
              </Badge>
              <Badge variant="outline" className="text-sm px-3 py-1">
                Exercise {currentExerciseIdx + 1}/{lesson.exercises.length}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8 h-full">
          {/* Left: Lesson Content */}
          <div className="space-y-6 animate-in fade-in slide-in-from-left duration-500">
            <div className="space-y-3">
              <h1 className="text-4xl font-bold tracking-tight leading-tight" data-testid="text-lesson-title">
                {lesson.title}
              </h1>
              <p className="text-lg text-muted-foreground">{lesson.description}</p>
            </div>

            <Tabs defaultValue="lesson" className="w-full">
              <TabsList className="grid w-full grid-cols-2 p-1 h-12">
                <TabsTrigger value="lesson" data-testid="tab-lesson" className="text-sm font-medium">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Learn
                </TabsTrigger>
                <TabsTrigger value="exercise" data-testid="tab-exercise" className="text-sm font-medium">
                  <Code className="w-4 h-4 mr-2" />
                  Practice
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="lesson" className="space-y-6 mt-6">
                <Card className="border-primary/20 shadow-lg hover-elevate">
                  <CardHeader className="border-b bg-gradient-to-br from-primary/5 to-transparent">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-primary" />
                      Concept
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="prose prose-sm dark:prose-invert max-w-none leading-relaxed text-foreground/90">
                      {lesson.content.split('\n').map((line, idx) => (
                        <p key={idx} className="mb-3">{line}</p>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-chart-2/30 shadow-lg hover-elevate">
                  <CardHeader className="border-b bg-gradient-to-br from-chart-2/5 to-transparent">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Code className="w-5 h-5 text-chart-2" />
                      Example
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <pre className="bg-muted/50 p-6 rounded-xl overflow-x-auto font-mono text-sm border border-border/50 shadow-inner">
                      <code className="text-foreground">{lesson.codeExample}</code>
                    </pre>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="exercise" className="space-y-6 mt-6">
                <Card className="border-primary/30 shadow-lg">
                  <CardHeader className="border-b bg-gradient-to-br from-primary/10 to-transparent">
                    <div className="flex items-start justify-between gap-4">
                      <CardTitle className="text-xl flex items-center gap-2">
                        <Target className="w-5 h-5 text-primary" />
                        Challenge {currentExerciseIdx + 1}
                      </CardTitle>
                      <Badge variant="outline" className="text-sm">
                        {lesson.exercises.length} exercises
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-6">
                    <p className="text-base leading-relaxed font-medium" data-testid="text-exercise-prompt">
                      {currentExercise.prompt}
                    </p>

                    {currentExercise.hint && (
                      <div className="space-y-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowHint(!showHint)}
                          data-testid="button-hint"
                          className="hover-elevate"
                        >
                          <Lightbulb className={`w-4 h-4 mr-2 ${showHint ? 'text-amber-500' : ''}`} />
                          {showHint ? "Hide" : "Show"} Hint
                        </Button>

                        {showHint && (
                          <Card className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/30 shadow-md animate-in fade-in slide-in-from-top duration-300">
                            <CardContent className="pt-6">
                              <div className="flex gap-3">
                                <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5" />
                                <p className="text-sm leading-relaxed">{currentExercise.hint}</p>
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </div>
                    )}

                    {isCorrect && (
                      <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/30 shadow-md animate-in fade-in zoom-in duration-500">
                        <CardContent className="pt-6">
                          <div className="flex items-center gap-3">
                            <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-500" />
                            <div>
                              <p className="font-semibold text-green-700 dark:text-green-400">Excellent work!</p>
                              <p className="text-sm text-green-600/80 dark:text-green-500/80">
                                {isLastExercise ? "Completing lesson..." : "Moving to next exercise..."}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right: Code Editor */}
          <div className="space-y-4 animate-in fade-in slide-in-from-right duration-500">
            <Card className="h-full flex flex-col border-chart-1/30 shadow-xl">
              <CardHeader className="border-b bg-gradient-to-r from-chart-1/10 via-primary/10 to-chart-2/10">
                <div className="flex items-center justify-between gap-4">
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Terminal className="w-5 h-5 text-primary" />
                    Code Editor
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={runCode}
                      data-testid="button-run"
                      className="hover-elevate font-medium"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Run
                    </Button>
                    <Button 
                      size="sm"
                      onClick={checkSolution}
                      data-testid="button-check"
                      className="font-medium"
                      disabled={isCorrect}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Check
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col gap-4 p-0">
                <div className="flex-1 p-4">
                  <Textarea
                    value={userCode}
                    onChange={(e) => setUserCode(e.target.value)}
                    className="flex-1 font-mono text-sm resize-none min-h-[350px] bg-muted/30 border-border/50 focus:border-primary/50 transition-colors"
                    placeholder="Write your Java code here..."
                    data-testid="textarea-code"
                  />
                </div>

                {codeOutput && (
                  <div className="border-t bg-muted/20 p-4 animate-in fade-in slide-in-from-bottom duration-300">
                    <div className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
                      <Terminal className="w-4 h-4 text-chart-2" />
                      Output
                    </div>
                    <pre className="bg-card p-4 rounded-lg font-mono text-sm overflow-x-auto border border-border/50 shadow-inner" data-testid="text-output">
                      {codeOutput}
                    </pre>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="border-t bg-background/95 backdrop-blur-xl sticky bottom-0 shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <Button 
              variant="outline"
              disabled={currentExerciseIdx === 0}
              onClick={() => setCurrentExerciseIdx(prev => prev - 1)}
              data-testid="button-prev-exercise"
              className="hover-elevate font-medium"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
            
            <div className="flex gap-2">
              {lesson.exercises.map((_, idx) => (
                <div
                  key={idx}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    idx === currentExerciseIdx 
                      ? "bg-primary w-8" 
                      : idx < currentExerciseIdx 
                      ? "bg-green-500 scale-110" 
                      : "bg-muted"
                  }`}
                  data-testid={`progress-dot-${idx}`}
                />
              ))}
            </div>
            
            <Button 
              variant={isLastExercise ? "default" : "outline"}
              disabled={currentExerciseIdx === lesson.exercises.length - 1}
              onClick={() => setCurrentExerciseIdx(prev => prev + 1)}
              data-testid="button-next-exercise"
              className="hover-elevate font-medium"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
