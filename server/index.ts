import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { createServer } from "http";

export const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const PORT = Number(process.env.PORT || 5000);
export const server = createServer(app);

function log(message: string) {
  console.log(message);
}

// Preserve local/Replit behavior; Vercel functions must not open their own listener.
if (!process.env.VERCEL) {
  server.listen(PORT, "0.0.0.0", () => {
    log(`Health check ready: serving on port ${PORT}`);
  });
}

app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (req.path.startsWith("/api")) log(`${req.method} ${req.path} ${res.statusCode} in ${duration}ms`);
  });
  next();
});

export const appReady = (async () => {
  await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    res.status(status).json({ message: err.message || "Internal Server Error" });
  });

  // The Vercel frontend is served by the static output/CDN. Do not import the
  // Vite dev server or static-file helper into the serverless API bundle.
  if (app.get("env") === "development" && !process.env.VERCEL) {
    const { setupVite } = await import("./vite");
    await setupVite(server, app);
  }

  log("App initialized.");
})();

export default app;
