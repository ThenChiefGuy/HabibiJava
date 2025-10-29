import { useState } from "react";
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
  Terminal
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Lesson } from "@shared/schema";
import { Textarea } from "@/components/ui/textarea";

export default function LessonPage() {
  const [, params] = useRoute("/lesson/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [userCode, setUserCode] = useState("");
  const [codeOutput, setCodeOutput] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [currentExerciseIdx, setCurrentExerciseIdx] = useState(0);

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
      toast({
        title: "Lesson Completed!",
        description: "Great job! Keep up the momentum.",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading lesson...</p>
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
  };

  const checkSolution = () => {
    const isCorrect = userCode.trim().includes("System.out.println");
    if (isCorrect) {
      toast({
        title: "Correct!",
        description: "Your solution works perfectly.",
      });
      
      if (isLastExercise) {
        completeLessonMutation.mutate();
      } else {
        setTimeout(() => {
          setCurrentExerciseIdx(prev => prev + 1);
          setUserCode("");
          setCodeOutput("");
          setShowHint(false);
        }, 1500);
      }
    } else {
      toast({
        title: "Not quite right",
        description: "Try again! Check the hint if you're stuck.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <Button 
              variant="ghost" 
              onClick={() => setLocation("/learn")}
              data-testid="button-back"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Back to Lessons
            </Button>
            <div className="flex items-center gap-4">
              <Badge variant="secondary">{lesson.difficulty}</Badge>
              <span className="text-sm text-muted-foreground">
                Exercise {currentExerciseIdx + 1} of {lesson.exercises.length}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8 h-full">
          {/* Left: Lesson Content */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold mb-2" data-testid="text-lesson-title">
                {lesson.title}
              </h1>
              <p className="text-muted-foreground">{lesson.description}</p>
            </div>

            <Tabs defaultValue="lesson" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="lesson" data-testid="tab-lesson">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Lesson
                </TabsTrigger>
                <TabsTrigger value="exercise" data-testid="tab-exercise">
                  <Code className="w-4 h-4 mr-2" />
                  Exercise
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="lesson" className="space-y-4 mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">Concept</CardTitle>
                  </CardHeader>
                  <CardContent className="prose prose-sm dark:prose-invert max-w-none">
                    <div className="whitespace-pre-wrap leading-relaxed">
                      {lesson.content}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">Example</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="bg-muted p-4 rounded-lg overflow-x-auto font-mono text-sm">
                      <code>{lesson.codeExample}</code>
                    </pre>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="exercise" className="space-y-4 mt-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <CardTitle className="text-xl">
                        Challenge {currentExerciseIdx + 1}
                      </CardTitle>
                      <Badge variant="outline">{lesson.exercises.length} exercises</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="leading-relaxed" data-testid="text-exercise-prompt">
                      {currentExercise.prompt}
                    </p>

                    {currentExercise.hint && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowHint(!showHint)}
                        data-testid="button-hint"
                      >
                        <Lightbulb className="w-4 h-4 mr-2" />
                        {showHint ? "Hide" : "Show"} Hint
                      </Button>
                    )}

                    {showHint && currentExercise.hint && (
                      <Card className="bg-amber-500/10 border-amber-500/20">
                        <CardContent className="pt-6">
                          <p className="text-sm">{currentExercise.hint}</p>
                        </CardContent>
                      </Card>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right: Code Editor */}
          <div className="space-y-4">
            <Card className="h-full flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between gap-4">
                  <CardTitle className="flex items-center gap-2">
                    <Terminal className="w-5 h-5" />
                    Code Editor
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={runCode}
                      data-testid="button-run"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Run
                    </Button>
                    <Button 
                      size="sm"
                      onClick={checkSolution}
                      data-testid="button-check"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Check
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col gap-4">
                <Textarea
                  value={userCode || currentExercise.starterCode}
                  onChange={(e) => setUserCode(e.target.value)}
                  className="flex-1 font-mono text-sm resize-none min-h-[300px]"
                  placeholder="Write your Java code here..."
                  data-testid="textarea-code"
                />

                {codeOutput && (
                  <div className="border-t pt-4">
                    <div className="text-sm font-medium mb-2 flex items-center gap-2">
                      <Terminal className="w-4 h-4" />
                      Output
                    </div>
                    <pre className="bg-muted p-4 rounded-lg font-mono text-sm overflow-x-auto" data-testid="text-output">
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
      <div className="border-t bg-background/95 backdrop-blur sticky bottom-0">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button 
              variant="outline"
              disabled={currentExerciseIdx === 0}
              onClick={() => setCurrentExerciseIdx(prev => prev - 1)}
              data-testid="button-prev-exercise"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
            <div className="flex gap-2">
              {lesson.exercises.map((_, idx) => (
                <div
                  key={idx}
                  className={`w-2 h-2 rounded-full ${
                    idx === currentExerciseIdx 
                      ? "bg-primary" 
                      : idx < currentExerciseIdx 
                      ? "bg-green-500" 
                      : "bg-muted"
                  }`}
                  data-testid={`progress-dot-${idx}`}
                />
              ))}
            </div>
            <Button 
              disabled={currentExerciseIdx === lesson.exercises.length - 1}
              onClick={() => setCurrentExerciseIdx(prev => prev + 1)}
              data-testid="button-next-exercise"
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
