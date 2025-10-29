import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Lesson data structure (stored in memory, not DB)
export interface Lesson {
  id: string;
  chapterId: string;
  title: string;
  description: string;
  content: string;
  codeExample: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedMinutes: number;
  order: number;
  exercises: Exercise[];
}

export interface Exercise {
  id: string;
  prompt: string;
  starterCode: string;
  solution: string;
  hint?: string;
  testCases?: string[];
}

export interface Chapter {
  id: string;
  title: string;
  description: string;
  icon: string;
  order: number;
  lessons: string[]; // lesson IDs
}

// Quiz data structure
export interface Quiz {
  id: string;
  lessonId: string;
  questions: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  type: "multiple-choice" | "code";
  options?: string[];
  correctAnswer: string;
  explanation?: string;
}

// Project data structure
export interface Project {
  id: string;
  title: string;
  description: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedHours: number;
  requirements: string[];
  starterCode: string;
  tags: string[];
  imageUrl?: string;
}

// User Progress (stored in memory)
export interface UserProgress {
  userId: string;
  completedLessons: string[];
  completedQuizzes: string[];
  completedProjects: string[];
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  xp: number;
  level: number;
  achievements: string[];
  lessonScores: Record<string, number>; // lessonId -> score (0-100)
  quizScores: Record<string, number>; // quizId -> score (0-100)
}

export const insertUserProgressSchema = z.object({
  userId: z.string(),
  lessonId: z.string().optional(),
  quizId: z.string().optional(),
  projectId: z.string().optional(),
  score: z.number().min(0).max(100).optional(),
});

export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;

// Achievement data structure
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  condition: {
    type: "lessons" | "streak" | "quiz" | "project" | "xp";
    value: number;
  };
}
