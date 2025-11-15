import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import type { DataPoint } from "@shared/schema";
import { storage } from "./storage";

const CATEGORIES = ['A', 'B', 'C'];
const INTERVAL_MS = 100;

// Request validation schemas
const InitializeRequestSchema = z.object({
  count: z.number().int().min(1).max(10000).default(1000),
});

const StreamRequestSchema = z.object({
  count: z.number().int().min(1).max(1000).default(10),
});

function generateDataPoints(
  count: number,
  startValue: number,
  startTimestamp: number,
  startCategory: string,
  sequenceFn: () => number
): DataPoint[] {
  const data: DataPoint[] = [];
  let currentValue = startValue;
  let currentCategory = startCategory;

  for (let i = 0; i < count; i++) {
    // Random walk with mean reversion
    const randomDelta = (Math.random() - 0.5) * 10;
    const meanReversion = (50 - currentValue) * 0.05;
    currentValue = Math.max(0, Math.min(100, currentValue + randomDelta + meanReversion));
    
    // Cycle through categories
    currentCategory = CATEGORIES[(CATEGORIES.indexOf(currentCategory) + 1) % CATEGORIES.length];
    
    const timestamp = startTimestamp + (i * INTERVAL_MS);
    
    data.push({
      id: `dp-${sequenceFn()}`,
      timestamp,
      value: currentValue,
      x: currentValue + (Math.random() - 0.5) * 20,
      y: Math.random() * 100,
      category: currentCategory,
    });
  }

  return data;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize storage once at startup
  if (!storage.isInitialized()) {
    const startTime = Date.now() - (1000 * INTERVAL_MS);
    const initialData = generateDataPoints(1000, 50, startTime, 'A', () => storage.getNextSequence());
    storage.addDataPoints(initialData);
  }

  // Get initial data for frontend
  app.post('/api/data/initialize', async (req, res) => {
    try {
      const { count } = InitializeRequestSchema.parse(req.body);
      
      // Return existing data without resetting timeline
      const dataCount = storage.getDataCount();
      const startIndex = Math.max(0, dataCount - count);
      const initialData = storage.getDataSlice(startIndex, dataCount);

      res.json({ 
        data: initialData,
        lastTimestamp: storage.getLastTimestamp(),
        lastValue: storage.getLastValue(),
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'Invalid request', details: error.errors });
      } else {
        res.status(500).json({ error: 'Failed to initialize data' });
      }
    }
  });

  // Stream new data points (continues from last state)
  app.post('/api/data/stream', async (req, res) => {
    try {
      const { count } = StreamRequestSchema.parse(req.body);
      
      // Get last state from storage
      const lastValue = storage.getLastValue();
      const lastTimestamp = storage.getLastTimestamp();
      const lastCategory = storage.getLastCategory();

      // Generate continuous data from last state with unique IDs
      const startTimestamp = lastTimestamp + INTERVAL_MS;
      const newData = generateDataPoints(count, lastValue, startTimestamp, lastCategory, () => storage.getNextSequence());
      storage.addDataPoints(newData);

      res.json({ 
        data: newData,
        lastTimestamp: storage.getLastTimestamp(),
        lastValue: storage.getLastValue(),
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: 'Invalid request', details: error.errors });
      } else {
        res.status(500).json({ error: 'Failed to stream data' });
      }
    }
  });

  // Get current data state (metadata only, no buffer cloning)
  app.get('/api/data/current', async (req, res) => {
    try {
      res.json({
        lastTimestamp: storage.getLastTimestamp(),
        lastValue: storage.getLastValue(),
        dataPointCount: storage.getDataCount(),
        isInitialized: storage.isInitialized(),
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to get current data' });
    }
  });

  // Get aggregated data - 1 minute intervals
  app.get('/api/data/aggregate/1min', async (req, res) => {
    try {
      const aggregated = storage.getAggregatedData(60 * 1000);
      res.json({ data: aggregated });
    } catch (error) {
      res.status(500).json({ error: 'Failed to aggregate data' });
    }
  });

  // Get aggregated data - 5 minute intervals
  app.get('/api/data/aggregate/5min', async (req, res) => {
    try {
      const aggregated = storage.getAggregatedData(5 * 60 * 1000);
      res.json({ data: aggregated });
    } catch (error) {
      res.status(500).json({ error: 'Failed to aggregate data' });
    }
  });

  // Get aggregated data - 1 hour intervals
  app.get('/api/data/aggregate/1hour', async (req, res) => {
    try {
      const aggregated = storage.getAggregatedData(60 * 60 * 1000);
      res.json({ data: aggregated });
    } catch (error) {
      res.status(500).json({ error: 'Failed to aggregate data' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
