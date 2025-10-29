import { 
  type User, 
  type InsertUser,
  type Lesson,
  type Chapter,
  type Quiz,
  type Project,
  type UserProgress,
  type Achievement,
  type InsertUserProgress
} from "@shared/schema";
import { randomUUID } from "crypto";

// Storage interface for all CRUD operations
export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Chapter operations
  getAllChapters(): Promise<Chapter[]>;
  getChapterById(id: string): Promise<Chapter | undefined>;

  // Lesson operations
  getLessonsByChapter(chapterId: string): Promise<Lesson[]>;
  getLessonById(id: string): Promise<Lesson | undefined>;

  // Quiz operations
  getQuizByLessonId(lessonId: string): Promise<Quiz | undefined>;

  // Project operations
  getAllProjects(): Promise<Project[]>;
  getProjectById(id: string): Promise<Project | undefined>;

  // Progress operations
  getUserProgress(userId: string): Promise<UserProgress>;
  updateUserProgress(userId: string, update: Partial<UserProgress>): Promise<UserProgress>;
  completeLesson(userId: string, lessonId: string, score: number): Promise<void>;
  completeQuiz(userId: string, quizId: string, score: number): Promise<void>;
  completeProject(userId: string, projectId: string): Promise<void>;

  // Achievement operations
  getAllAchievements(): Promise<Achievement[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private chapters: Map<string, Chapter>;
  private lessons: Map<string, Lesson>;
  private quizzes: Map<string, Quiz>;
  private projects: Map<string, Project>;
  private userProgress: Map<string, UserProgress>;
  private achievements: Map<string, Achievement>;

  constructor() {
    this.users = new Map();
    this.chapters = new Map();
    this.lessons = new Map();
    this.quizzes = new Map();
    this.projects = new Map();
    this.userProgress = new Map();
    this.achievements = new Map();
    
    this.initializeMockData();
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    
    // Initialize user progress
    this.userProgress.set(id, {
      userId: id,
      completedLessons: [],
      completedQuizzes: [],
      completedProjects: [],
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: new Date().toISOString().split('T')[0],
      xp: 0,
      level: 1,
      achievements: [],
      lessonScores: {},
      quizScores: {}
    });
    
    return user;
  }

  // Chapter operations
  async getAllChapters(): Promise<Chapter[]> {
    return Array.from(this.chapters.values()).sort((a, b) => a.order - b.order);
  }

  async getChapterById(id: string): Promise<Chapter | undefined> {
    return this.chapters.get(id);
  }

  // Lesson operations
  async getLessonsByChapter(chapterId: string): Promise<Lesson[]> {
    return Array.from(this.lessons.values())
      .filter(lesson => lesson.chapterId === chapterId)
      .sort((a, b) => a.order - b.order);
  }

  async getLessonById(id: string): Promise<Lesson | undefined> {
    return this.lessons.get(id);
  }

  // Quiz operations
  async getQuizByLessonId(lessonId: string): Promise<Quiz | undefined> {
    return Array.from(this.quizzes.values()).find(quiz => quiz.lessonId === lessonId);
  }

  // Project operations
  async getAllProjects(): Promise<Project[]> {
    return Array.from(this.projects.values());
  }

  async getProjectById(id: string): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  // Progress operations
  async getUserProgress(userId: string): Promise<UserProgress> {
    let progress = this.userProgress.get(userId);
    
    if (!progress) {
      progress = {
        userId,
        completedLessons: [],
        completedQuizzes: [],
        completedProjects: [],
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: new Date().toISOString().split('T')[0],
        xp: 0,
        level: 1,
        achievements: [],
        lessonScores: {},
        quizScores: {}
      };
      this.userProgress.set(userId, progress);
    }
    
    return progress;
  }

  async updateUserProgress(userId: string, update: Partial<UserProgress>): Promise<UserProgress> {
    const current = await this.getUserProgress(userId);
    const updated = { ...current, ...update };
    this.userProgress.set(userId, updated);
    return updated;
  }

  async completeLesson(userId: string, lessonId: string, score: number): Promise<void> {
    const progress = await this.getUserProgress(userId);
    
    if (!progress.completedLessons.includes(lessonId)) {
      progress.completedLessons.push(lessonId);
      progress.xp += 10;
      progress.level = Math.floor(progress.xp / 100) + 1;
    }
    
    progress.lessonScores[lessonId] = score;
    
    // Update streak
    const today = new Date().toISOString().split('T')[0];
    const lastDate = new Date(progress.lastActiveDate);
    const todayDate = new Date(today);
    const daysDiff = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 0) {
      // Same day, no change
    } else if (daysDiff === 1) {
      progress.currentStreak += 1;
      progress.longestStreak = Math.max(progress.longestStreak, progress.currentStreak);
    } else {
      progress.currentStreak = 1;
    }
    
    progress.lastActiveDate = today;
    this.userProgress.set(userId, progress);
    
    // Check achievements
    await this.checkAchievements(userId);
  }

  async completeQuiz(userId: string, quizId: string, score: number): Promise<void> {
    const progress = await this.getUserProgress(userId);
    
    if (!progress.completedQuizzes.includes(quizId)) {
      progress.completedQuizzes.push(quizId);
      progress.xp += 15;
      progress.level = Math.floor(progress.xp / 100) + 1;
    }
    
    progress.quizScores[quizId] = score;
    this.userProgress.set(userId, progress);
    
    await this.checkAchievements(userId);
  }

  async completeProject(userId: string, projectId: string): Promise<void> {
    const progress = await this.getUserProgress(userId);
    
    if (!progress.completedProjects.includes(projectId)) {
      progress.completedProjects.push(projectId);
      progress.xp += 50;
      progress.level = Math.floor(progress.xp / 100) + 1;
    }
    
    this.userProgress.set(userId, progress);
    await this.checkAchievements(userId);
  }

  private async checkAchievements(userId: string): Promise<void> {
    const progress = await this.getUserProgress(userId);
    const achievements = await this.getAllAchievements();
    
    for (const achievement of achievements) {
      if (progress.achievements.includes(achievement.id)) continue;
      
      let unlock = false;
      
      switch (achievement.condition.type) {
        case "lessons":
          unlock = progress.completedLessons.length >= achievement.condition.value;
          break;
        case "streak":
          unlock = progress.currentStreak >= achievement.condition.value;
          break;
        case "quiz":
          unlock = progress.completedQuizzes.length >= achievement.condition.value;
          break;
        case "project":
          unlock = progress.completedProjects.length >= achievement.condition.value;
          break;
        case "xp":
          unlock = progress.xp >= achievement.condition.value;
          break;
      }
      
      if (unlock) {
        progress.achievements.push(achievement.id);
        progress.xp += 25; // Bonus XP for achievement
      }
    }
    
    this.userProgress.set(userId, progress);
  }

  // Achievement operations
  async getAllAchievements(): Promise<Achievement[]> {
    return Array.from(this.achievements.values());
  }

  // Initialize mock data
  private initializeMockData(): void {
    // Sample achievements
    const achievementData: Achievement[] = [
      {
        id: "first-lesson",
        title: "First Steps",
        description: "Complete your first lesson",
        icon: "Target",
        condition: { type: "lessons", value: 1 }
      },
      {
        id: "five-lessons",
        title: "Making Progress",
        description: "Complete 5 lessons",
        icon: "BookOpen",
        condition: { type: "lessons", value: 5 }
      },
      {
        id: "streak-7",
        title: "Week Warrior",
        description: "Maintain a 7-day streak",
        icon: "Flame",
        condition: { type: "streak", value: 7 }
      },
      {
        id: "first-project",
        title: "Builder",
        description: "Complete your first project",
        icon: "Hammer",
        condition: { type: "project", value: 1 }
      },
      {
        id: "quiz-master",
        title: "Quiz Master",
        description: "Pass 10 quizzes",
        icon: "GraduationCap",
        condition: { type: "quiz", value: 10 }
      },
      {
        id: "xp-500",
        title: "Rising Star",
        description: "Earn 500 XP",
        icon: "Star",
        condition: { type: "xp", value: 500 }
      }
    ];

    achievementData.forEach(achievement => {
      this.achievements.set(achievement.id, achievement);
    });

    // Sample chapters
    const chaptersData: Chapter[] = [
      {
        id: "basics",
        title: "Java Basics",
        description: "Start your journey with fundamental Java concepts",
        icon: "BookOpen",
        order: 1,
        lessons: ["basics-1", "basics-2", "basics-3"]
      },
      {
        id: "oop",
        title: "Object-Oriented Programming",
        description: "Master classes, objects, and OOP principles",
        icon: "Boxes",
        order: 2,
        lessons: ["oop-1", "oop-2", "oop-3"]
      },
      {
        id: "advanced",
        title: "Advanced Concepts",
        description: "Explore collections, exceptions, and file handling",
        icon: "Rocket",
        order: 3,
        lessons: ["adv-1", "adv-2"]
      }
    ];

    chaptersData.forEach(chapter => {
      this.chapters.set(chapter.id, chapter);
    });

    // Sample lessons for Java Basics
    const lessonsData: Lesson[] = [
      {
        id: "basics-1",
        chapterId: "basics",
        title: "Hello World & Your First Program",
        description: "Write your very first Java program and understand its structure",
        content: `Welcome to Java! Every Java program starts with a class. The 'main' method is where your program begins execution.

The System.out.println() statement prints text to the console. This is how you display output to users.

Java is case-sensitive, so 'Main' is different from 'main'. Pay attention to capitalization!`,
        codeExample: `public class HelloWorld {
  public static void main(String[] args) {
    System.out.println("Hello, World!");
  }
}`,
        difficulty: "beginner",
        estimatedMinutes: 10,
        order: 1,
        exercises: [
          {
            id: "ex-1",
            prompt: "Write a program that prints 'Hello, Java!' to the console.",
            starterCode: `public class Main {
  public static void main(String[] args) {
    // Write your code here
    
  }
}`,
            solution: `public class Main {
  public static void main(String[] args) {
    System.out.println("Hello, Java!");
  }
}`,
            hint: "Use System.out.println() to print text"
          }
        ]
      },
      {
        id: "basics-2",
        chapterId: "basics",
        title: "Variables & Data Types",
        description: "Learn how to store and work with different types of data",
        content: `Variables are containers for storing data values. In Java, you must declare the type of data a variable will hold.

Common data types:
- int: whole numbers (e.g., 42)
- double: decimal numbers (e.g., 3.14)
- String: text (e.g., "Hello")
- boolean: true or false

Variable naming rules: start with a letter, use camelCase for multi-word names.`,
        codeExample: `public class Variables {
  public static void main(String[] args) {
    int age = 25;
    double price = 19.99;
    String name = "Java";
    boolean isAwesome = true;
    
    System.out.println("Age: " + age);
    System.out.println("Price: $" + price);
  }
}`,
        difficulty: "beginner",
        estimatedMinutes: 15,
        order: 2,
        exercises: [
          {
            id: "ex-2",
            prompt: "Create variables for your name (String) and age (int), then print them.",
            starterCode: `public class Main {
  public static void main(String[] args) {
    // Declare your variables here
    
    // Print them
    
  }
}`,
            solution: `public class Main {
  public static void main(String[] args) {
    String name = "Student";
    int age = 20;
    System.out.println("Name: " + name);
    System.out.println("Age: " + age);
  }
}`,
            hint: "Remember to use String for text and int for whole numbers"
          }
        ]
      },
      {
        id: "basics-3",
        chapterId: "basics",
        title: "Operators & Expressions",
        description: "Perform calculations and comparisons with operators",
        content: `Operators let you perform operations on variables and values.

Arithmetic operators: + (add), - (subtract), * (multiply), / (divide), % (modulus)
Comparison operators: == (equals), != (not equals), > (greater than), < (less than)
Logical operators: && (and), || (or), ! (not)

These are the building blocks for making decisions in your programs!`,
        codeExample: `public class Operators {
  public static void main(String[] args) {
    int a = 10;
    int b = 5;
    
    System.out.println("Sum: " + (a + b));
    System.out.println("Product: " + (a * b));
    System.out.println("Is a > b? " + (a > b));
  }
}`,
        difficulty: "beginner",
        estimatedMinutes: 12,
        order: 3,
        exercises: [
          {
            id: "ex-3",
            prompt: "Calculate and print the area of a rectangle with width 5 and height 10.",
            starterCode: `public class Main {
  public static void main(String[] args) {
    int width = 5;
    int height = 10;
    // Calculate area
    
    // Print the result
    
  }
}`,
            solution: `public class Main {
  public static void main(String[] args) {
    int width = 5;
    int height = 10;
    int area = width * height;
    System.out.println("Area: " + area);
  }
}`,
            hint: "Area = width * height"
          }
        ]
      },
      {
        id: "oop-1",
        chapterId: "oop",
        title: "Classes & Objects",
        description: "Understand the foundation of object-oriented programming",
        content: `A class is a blueprint for creating objects. An object is an instance of a class.

Classes contain:
- Fields (variables) to store data
- Methods (functions) to perform actions

Think of a class like a cookie cutter, and objects are the cookies made from it!`,
        codeExample: `public class Dog {
  String name;
  int age;
  
  void bark() {
    System.out.println(name + " says: Woof!");
  }
}

// In main:
Dog myDog = new Dog();
myDog.name = "Buddy";
myDog.age = 3;
myDog.bark();`,
        difficulty: "intermediate",
        estimatedMinutes: 20,
        order: 1,
        exercises: [
          {
            id: "ex-4",
            prompt: "Create a Car class with brand and year fields, and a displayInfo method.",
            starterCode: `public class Car {
  // Add fields here
  
  // Add displayInfo method
  
}`,
            solution: `public class Car {
  String brand;
  int year;
  
  void displayInfo() {
    System.out.println(brand + " (" + year + ")");
  }
}`,
            hint: "Fields are variables inside a class"
          }
        ]
      },
      {
        id: "oop-2",
        chapterId: "oop",
        title: "Constructors",
        description: "Initialize objects with constructors",
        content: `A constructor is a special method that initializes new objects. It has the same name as the class and no return type.

Constructors make it easy to create objects with initial values in one step!`,
        codeExample: `public class Person {
  String name;
  int age;
  
  // Constructor
  public Person(String name, int age) {
    this.name = name;
    this.age = age;
  }
}

// Usage:
Person person = new Person("Alice", 25);`,
        difficulty: "intermediate",
        estimatedMinutes: 18,
        order: 2,
        exercises: [
          {
            id: "ex-5",
            prompt: "Add a constructor to the Book class that sets title and author.",
            starterCode: `public class Book {
  String title;
  String author;
  
  // Add constructor here
  
}`,
            solution: `public class Book {
  String title;
  String author;
  
  public Book(String title, String author) {
    this.title = title;
    this.author = author;
  }
}`,
            hint: "Constructor name matches the class name"
          }
        ]
      },
      {
        id: "oop-3",
        chapterId: "oop",
        title: "Encapsulation & Getters/Setters",
        description: "Control access to your data with encapsulation",
        content: `Encapsulation means hiding internal data and providing controlled access through methods.

Use 'private' for fields to hide them, then provide 'public' getter and setter methods.

This protects your data from invalid changes and gives you control over how it's accessed.`,
        codeExample: `public class BankAccount {
  private double balance;
  
  public double getBalance() {
    return balance;
  }
  
  public void deposit(double amount) {
    if (amount > 0) {
      balance += amount;
    }
  }
}`,
        difficulty: "intermediate",
        estimatedMinutes: 22,
        order: 3,
        exercises: [
          {
            id: "ex-6",
            prompt: "Create a Student class with a private 'grade' field and getter/setter methods.",
            starterCode: `public class Student {
  // Add private grade field
  
  // Add getter method
  
  // Add setter method
  
}`,
            solution: `public class Student {
  private int grade;
  
  public int getGrade() {
    return grade;
  }
  
  public void setGrade(int grade) {
    this.grade = grade;
  }
}`,
            hint: "Private fields can only be accessed through public methods"
          }
        ]
      },
      {
        id: "adv-1",
        chapterId: "advanced",
        title: "Arrays & Collections",
        description: "Work with multiple values efficiently",
        content: `Arrays store multiple values of the same type in a single variable.

ArrayList is a more flexible alternative that can grow and shrink dynamically.

Collections make it easy to manage groups of data in your programs.`,
        codeExample: `// Array
int[] numbers = {1, 2, 3, 4, 5};

// ArrayList
ArrayList<String> names = new ArrayList<>();
names.add("Alice");
names.add("Bob");
System.out.println(names.get(0));`,
        difficulty: "advanced",
        estimatedMinutes: 25,
        order: 1,
        exercises: [
          {
            id: "ex-7",
            prompt: "Create an array of 5 integers and print the sum of all elements.",
            starterCode: `public class Main {
  public static void main(String[] args) {
    // Create array
    
    // Calculate sum
    
    // Print result
    
  }
}`,
            solution: `public class Main {
  public static void main(String[] args) {
    int[] numbers = {10, 20, 30, 40, 50};
    int sum = 0;
    for (int num : numbers) {
      sum += num;
    }
    System.out.println("Sum: " + sum);
  }
}`,
            hint: "Use a loop to iterate through the array"
          }
        ]
      },
      {
        id: "adv-2",
        chapterId: "advanced",
        title: "Exception Handling",
        description: "Handle errors gracefully in your programs",
        content: `Exceptions are errors that occur during program execution. Using try-catch blocks, you can handle these errors gracefully.

This prevents your program from crashing and allows you to provide helpful error messages to users.`,
        codeExample: `try {
  int result = 10 / 0; // This will throw an exception
} catch (ArithmeticException e) {
  System.out.println("Cannot divide by zero!");
} finally {
  System.out.println("Cleanup code here");
}`,
        difficulty: "advanced",
        estimatedMinutes: 20,
        order: 2,
        exercises: [
          {
            id: "ex-8",
            prompt: "Write a try-catch block that handles division by zero.",
            starterCode: `public class Main {
  public static void main(String[] args) {
    int a = 10;
    int b = 0;
    // Add try-catch here
    
  }
}`,
            solution: `public class Main {
  public static void main(String[] args) {
    int a = 10;
    int b = 0;
    try {
      int result = a / b;
      System.out.println("Result: " + result);
    } catch (ArithmeticException e) {
      System.out.println("Error: Cannot divide by zero");
    }
  }
}`,
            hint: "Use ArithmeticException for division errors"
          }
        ]
      }
    ];

    lessonsData.forEach(lesson => {
      this.lessons.set(lesson.id, lesson);
    });

    // Sample projects
    const projectsData: Project[] = [
      {
        id: "calculator",
        title: "Build a Calculator",
        description: "Create a command-line calculator that performs basic arithmetic operations",
        difficulty: "beginner",
        estimatedHours: 2,
        requirements: [
          "Accept two numbers as input",
          "Perform addition, subtraction, multiplication, division",
          "Handle division by zero errors",
          "Display results to the user"
        ],
        starterCode: `public class Calculator {
  public static void main(String[] args) {
    // Your calculator code here
  }
}`,
        tags: ["Math", "User Input", "Error Handling"]
      },
      {
        id: "guessing-game",
        title: "Number Guessing Game",
        description: "Build an interactive game where players guess a random number",
        difficulty: "beginner",
        estimatedHours: 3,
        requirements: [
          "Generate a random number between 1-100",
          "Accept user guesses",
          "Provide hints (higher/lower)",
          "Count number of attempts",
          "Announce when player wins"
        ],
        starterCode: `import java.util.Random;
import java.util.Scanner;

public class GuessingGame {
  public static void main(String[] args) {
    // Your game code here
  }
}`,
        tags: ["Game", "Loops", "Random", "User Input"]
      },
      {
        id: "todo-app",
        title: "To-Do List Manager",
        description: "Create a command-line application to manage tasks",
        difficulty: "intermediate",
        estimatedHours: 4,
        requirements: [
          "Add new tasks",
          "Mark tasks as complete",
          "Delete tasks",
          "Display all tasks",
          "Save tasks to a file (optional)"
        ],
        starterCode: `import java.util.ArrayList;

public class TodoApp {
  public static void main(String[] args) {
    ArrayList<String> tasks = new ArrayList<>();
    // Your app code here
  }
}`,
        tags: ["ArrayList", "CRUD", "File I/O"]
      },
      {
        id: "student-grades",
        title: "Student Grade Tracker",
        description: "Build a system to track and analyze student grades",
        difficulty: "intermediate",
        estimatedHours: 5,
        requirements: [
          "Create Student class with name and grades",
          "Calculate average grade",
          "Determine letter grade (A-F)",
          "Find highest and lowest scores",
          "Display student report"
        ],
        starterCode: `public class Student {
  private String name;
  private ArrayList<Double> grades;
  
  // Add your code here
}`,
        tags: ["OOP", "Classes", "Collections", "Math"]
      }
    ];

    projectsData.forEach(project => {
      this.projects.set(project.id, project);
    });
  }
}

export const storage = new MemStorage();
