import express from "express";
import { registerRoutes } from "../server/routes";

// Keep the serverless API independent from the Vite development server.
// Vercel serves the frontend as static assets; this function only handles /api/*.
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const appReady = registerRoutes(app);

export default async function handler(req: any, res: any) {
  try {
    await appReady;
    return app(req, res);
  } catch (error) {
    console.error("API initialization failed:", error);
    return res.status(500).json({ message: "API initialization failed" });
  }
}
