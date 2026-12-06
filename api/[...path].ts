import type { VercelRequest, VercelResponse } from "@vercel/node";
import app, { appReady } from "../server/index";

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
) {
  try {
    await appReady;
    return app(req, res);
  } catch (error) {
    console.error("API initialization failed:", error);
    return res.status(500).json({ message: "API initialization failed" });
  }
}
