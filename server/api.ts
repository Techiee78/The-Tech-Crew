import express from "express";
import { registerRoutes } from "./routes";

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
