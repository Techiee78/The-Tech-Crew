import type { Express, Request, Response } from "express";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";

function requireAdmin(req: Request, res: Response): boolean {
  if (!req.isAuthenticated()) {
    res.status(401).json({ message: "Unauthorized" });
    return false;
  }
  if (!(req.user as any)?.isAdmin) {
    res.status(403).json({ message: "Forbidden" });
    return false;
  }
  return true;
}

export async function registerRoutes(app: Express): Promise<void> {
  // Setup Auth (Passport session)
  setupAuth(app);

  // === Properties ===
  app.get(api.properties.list.path, async (req, res) => {
    const properties = await storage.getProperties();
    let filtered = properties;
    const type = req.query.type as string;
    if (type) {
      filtered = filtered.filter(p => p.type === type);
    }
    res.json(filtered);
  });

  app.get(api.properties.get.path, async (req, res) => {
    const property = await storage.getProperty(Number(req.params.id));
    if (!property) return res.status(404).json({ message: "Not found" });
    res.json(property);
  });

  app.post(api.properties.create.path, async (req, res) => {
    if (!requireAdmin(req, res)) return;
    const input = api.properties.create.input.parse(req.body);
    const property = await storage.createProperty(input);
    res.status(201).json(property);
  });

  app.put(api.properties.update.path, async (req, res) => {
    if (!requireAdmin(req, res)) return;
    const input = api.properties.update.input.parse(req.body);
    const property = await storage.updateProperty(Number(req.params.id), input);
    res.json(property);
  });

  app.delete(api.properties.delete.path, async (req, res) => {
    if (!requireAdmin(req, res)) return;
    await storage.deleteProperty(Number(req.params.id));
    res.status(204).send();
  });

  // === Cars ===
  app.get(api.cars.list.path, async (req, res) => {
    const cars = await storage.getCars();
    let filtered = cars;
    const category = req.query.category as string;
    if (category) {
      filtered = filtered.filter(c => c.category === category);
    }
    res.json(filtered);
  });

  app.post(api.cars.create.path, async (req, res) => {
    if (!requireAdmin(req, res)) return;
    const input = api.cars.create.input.parse(req.body);
    const car = await storage.createCar(input);
    res.status(201).json(car);
  });

  app.put("/api/cars/:id", async (req, res) => {
    if (!requireAdmin(req, res)) return;
    const car = await storage.updateCar(Number(req.params.id), req.body);
    res.json(car);
  });

  app.delete(api.cars.delete.path, async (req, res) => {
    if (!requireAdmin(req, res)) return;
    await storage.deleteCar(Number(req.params.id));
    res.status(204).send();
  });

  // === Enquiries ===
  app.post(api.enquiries.create.path, async (req, res) => {
    try {
      const input = api.enquiries.create.input.parse(req.body);
      const enquiry = await storage.createEnquiry(input);
      res.status(201).json(enquiry);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.get(api.enquiries.list.path, async (req, res) => {
    if (!requireAdmin(req, res)) return;
    const enquiries = await storage.getEnquiries();
    res.json(enquiries);
  });

}
