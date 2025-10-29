import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Code, Flame, Trophy, Zap, BookOpen, Target, Users, Rocket } from "lucide-react";

export default function Home() {
  const features = [
    {
      icon: Code,
      title: "Interactive Code Editor",
      description: "Write and run Java code directly in your browser with instant feedback"
    },
    {
      icon: BookOpen,
      title: "Step-by-Step Lessons",
      description: "Learn Java from basics to advanced concepts with guided tutorials"
    },
    {
      icon: Target,
      title: "Hands-on Projects",
      description: "Build real applications and solidify your learning with practical projects"
    },
    {
      icon: Trophy,
      title: "Track Your Progress",
      description: "Earn badges, maintain streaks, and level up as you master Java"
    }
  ];

  const curriculum = [
    {
      title: "Java Basics",
      lessons: 12,
      time: "3 hours",
      topics: ["Variables & Data Types", "Operators", "Control Flow", "Methods"]
    },
    {
      title: "Object-Oriented Programming",
      lessons: 15,
      time: "5 hours",
      topics: ["Classes & Objects", "Inheritance", "Polymorphism", "Interfaces"]
    },
    {
      title: "Advanced Concepts",
      lessons: 10,
      time: "4 hours",
      topics: ["Collections", "Exception Handling", "File I/O", "Generics"]
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary/10 via-background to-chart-2/10">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <Badge className="text-sm px-4 py-1" variant="secondary" data-testid="badge-free">
                <Zap className="w-3 h-3 mr-1" />
                100% Free Forever
              </Badge>
              <h1 className="text-5xl lg:text-6xl font-bold tracking-tight leading-tight" data-testid="text-hero-title">
                Learn Java,
                <br />
                <span className="text-primary">Build Anything</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed max-w-lg" data-testid="text-hero-subtitle">
                Master Java programming with interactive lessons, hands-on projects, and instant feedback. Perfect for beginners and aspiring developers.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/learn">
                  <Button size="lg" className="px-8 py-6 text-lg rounded-full font-semibold" data-testid="button-start-learning">
                    <Rocket className="w-5 h-5 mr-2" />
                    Start Learning
                  </Button>
                </Link>
                <Link href="/learn">
                  <Button size="lg" variant="outline" className="px-8 py-6 text-lg rounded-full font-semibold" data-testid="button-view-curriculum">
                    View Curriculum
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-8 pt-4">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Join 50,000+ learners</span>
                </div>
              </div>
            </div>

            {/* Right Illustration */}
            <div className="relative lg:block hidden">
              <div className="relative p-8">
                <Card className="transform rotate-2 hover:rotate-0 transition-transform duration-300">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="secondary">Lesson 1</Badge>
                      <Badge className="bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20">Completed</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <pre className="bg-muted p-4 rounded-lg font-mono text-sm overflow-x-auto">
                      <code className="text-foreground">{`public class HelloWorld {
  public static void main(String[] args) {
    System.out.println("Hello, Java!");
  }
}`}</code>
                    </pre>
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 bg-muted rounded-full overflow-hidden">
                        <div className="h-full w-full bg-primary rounded-full" />
                      </div>
                      <span className="text-sm font-medium text-primary">100%</span>
                    </div>
                  </CardContent>
                </Card>
                <div className="absolute -top-4 -right-4 w-24 h-24 bg-primary/20 rounded-full blur-3xl" />
                <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-chart-2/20 rounded-full blur-3xl" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Path Preview */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl font-bold tracking-tight" data-testid="text-curriculum-title">Complete Java Curriculum</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A structured learning path from beginner to advanced Java developer
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {curriculum.map((chapter, idx) => (
              <Card key={idx} className="hover-elevate" data-testid={`card-chapter-${idx}`}>
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="secondary">{chapter.lessons} lessons</Badge>
                    <span className="text-sm text-muted-foreground">{chapter.time}</span>
                  </div>
                  <CardTitle className="text-2xl">{chapter.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {chapter.topics.map((topic, topicIdx) => (
                      <li key={topicIdx} className="flex items-start gap-2 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <span className="text-muted-foreground">{topic}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl font-bold tracking-tight" data-testid="text-features-title">Why Habibi Java?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need to master Java programming
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, idx) => (
              <Card key={idx} className="hover-elevate text-center" data-testid={`card-feature-${idx}`}>
                <CardHeader>
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="w-8 h-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary via-primary/90 to-chart-1 text-primary-foreground">
        <div className="container mx-auto px-4 text-center space-y-8">
          <h2 className="text-4xl lg:text-5xl font-bold tracking-tight" data-testid="text-cta-title">
            Start Your Java Journey Today
          </h2>
          <p className="text-xl opacity-90 max-w-2xl mx-auto">
            Join thousands of students learning Java with interactive lessons and real-world projects
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/learn">
              <Button size="lg" variant="secondary" className="px-8 py-6 text-lg rounded-full font-semibold" data-testid="button-cta-start">
                Get Started Free
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-2">
              <Code className="w-6 h-6 text-primary" />
              <span className="text-xl font-bold">Habibi Java</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Learn Java programming for free. Built with love for aspiring developers.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
