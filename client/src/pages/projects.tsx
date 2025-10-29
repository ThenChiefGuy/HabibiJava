import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  CheckCircle2, 
  Clock,
  Code,
  Rocket
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Project, UserProgress } from "@shared/schema";

export default function ProjectsPage() {
  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  const { data: userProgress } = useQuery<UserProgress>({
    queryKey: ["/api/progress"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading projects...</p>
        </div>
      </div>
    );
  }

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
            <h1 className="text-xl font-bold">Projects</h1>
            <div className="w-24" />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="mb-12 text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
              <Rocket className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight" data-testid="text-title">
              Build Real Projects
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Apply what you've learned by building complete Java applications from scratch
            </p>
          </div>

          {/* Projects Grid */}
          <div className="grid md:grid-cols-2 gap-8">
            {projects?.map((project, idx) => {
              const isCompleted = userProgress?.completedProjects.includes(project.id);
              
              return (
                <Card 
                  key={project.id} 
                  className="hover-elevate flex flex-col"
                  data-testid={`card-project-${idx}`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Badge 
                        variant={isCompleted ? "default" : "secondary"}
                        className="capitalize"
                      >
                        {project.difficulty}
                      </Badge>
                      {isCompleted && (
                        <CheckCircle2 
                          className="w-5 h-5 text-green-600 dark:text-green-500" 
                          data-testid={`icon-completed-${project.id}`}
                        />
                      )}
                    </div>
                    <CardTitle className="text-2xl leading-tight">
                      {project.title}
                    </CardTitle>
                    <CardDescription className="leading-relaxed">
                      {project.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col gap-6">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>~{project.estimatedHours}h</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Code className="w-4 h-4" />
                        <span>{project.requirements.length} requirements</span>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-3 text-sm">What you'll build:</h4>
                      <ul className="space-y-2">
                        {project.requirements.slice(0, 3).map((req, reqIdx) => (
                          <li key={reqIdx} className="flex items-start gap-2 text-sm">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                            <span className="text-muted-foreground">{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-auto">
                      {project.tags.map((tag, tagIdx) => (
                        <Badge key={tagIdx} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    <Button 
                      className="w-full font-semibold"
                      variant={isCompleted ? "outline" : "default"}
                      data-testid={`button-start-${idx}`}
                    >
                      {isCompleted ? "View Project" : "Start Building"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Coming Soon */}
          <Card className="mt-12 bg-muted/50 border-dashed">
            <CardContent className="py-12 text-center space-y-4">
              <div className="text-4xl mb-2">🚀</div>
              <h3 className="text-xl font-semibold">More Projects Coming Soon!</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                We're constantly adding new exciting projects to help you master Java development
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
