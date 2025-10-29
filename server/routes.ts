import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserProgressSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Default user ID for MVP (no auth yet)
  const DEFAULT_USER_ID = "default-user";

  // Initialize default user if not exists
  const initDefaultUser = async () => {
    let user = await storage.getUser(DEFAULT_USER_ID);
    if (!user) {
      // Create a default user for MVP
      user = {
        id: DEFAULT_USER_ID,
        username: "guest",
        password: "guest"
      };
      await storage.createUser({ username: "guest", password: "guest" });
    }
    return user;
  };

  // Initialize on startup
  await initDefaultUser();

  // Chapters endpoints
  app.get("/api/chapters", async (req, res) => {
    try {
      const chapters = await storage.getAllChapters();
      res.json(chapters);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chapters" });
    }
  });

  app.get("/api/chapters/:id", async (req, res) => {
    try {
      const chapter = await storage.getChapterById(req.params.id);
      if (!chapter) {
        return res.status(404).json({ error: "Chapter not found" });
      }
      res.json(chapter);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chapter" });
    }
  });

  // Lessons endpoints
  app.get("/api/chapters/:chapterId/lessons", async (req, res) => {
    try {
      const lessons = await storage.getLessonsByChapter(req.params.chapterId);
      res.json(lessons);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lessons" });
    }
  });

  app.get("/api/lesson/:id", async (req, res) => {
    try {
      const lesson = await storage.getLessonById(req.params.id);
      if (!lesson) {
        return res.status(404).json({ error: "Lesson not found" });
      }
      res.json(lesson);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lesson" });
    }
  });

  // Progress endpoints
  app.get("/api/progress", async (req, res) => {
    try {
      const progress = await storage.getUserProgress(DEFAULT_USER_ID);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch progress" });
    }
  });

  app.post("/api/progress/lesson", async (req, res) => {
    try {
      const body = req.body;
      
      if (!body.lessonId) {
        return res.status(400).json({ error: "lessonId is required" });
      }

      const score = body.score || 100;
      await storage.completeLesson(DEFAULT_USER_ID, body.lessonId, score);
      
      const updatedProgress = await storage.getUserProgress(DEFAULT_USER_ID);
      res.json(updatedProgress);
    } catch (error) {
      res.status(500).json({ error: "Failed to update progress" });
    }
  });

  app.post("/api/progress/quiz", async (req, res) => {
    try {
      const body = req.body;
      
      if (!body.quizId) {
        return res.status(400).json({ error: "quizId is required" });
      }

      const score = body.score || 100;
      await storage.completeQuiz(DEFAULT_USER_ID, body.quizId, score);
      
      const updatedProgress = await storage.getUserProgress(DEFAULT_USER_ID);
      res.json(updatedProgress);
    } catch (error) {
      res.status(500).json({ error: "Failed to update quiz progress" });
    }
  });

  app.post("/api/progress/project", async (req, res) => {
    try {
      const body = req.body;
      
      if (!body.projectId) {
        return res.status(400).json({ error: "projectId is required" });
      }

      await storage.completeProject(DEFAULT_USER_ID, body.projectId);
      
      const updatedProgress = await storage.getUserProgress(DEFAULT_USER_ID);
      res.json(updatedProgress);
    } catch (error) {
      res.status(500).json({ error: "Failed to update project progress" });
    }
  });

  // Quiz endpoints
  app.get("/api/quiz/:lessonId", async (req, res) => {
    try {
      const quiz = await storage.getQuizByLessonId(req.params.lessonId);
      if (!quiz) {
        return res.status(404).json({ error: "Quiz not found" });
      }
      res.json(quiz);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch quiz" });
    }
  });

  // Projects endpoints
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getAllProjects();
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProjectById(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  // Achievements endpoints
  app.get("/api/achievements", async (req, res) => {
    try {
      const achievements = await storage.getAllAchievements();
      res.json(achievements);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch achievements" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
