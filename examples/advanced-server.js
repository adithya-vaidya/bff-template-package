/**
 * Example: BFF Server with Custom Configuration
 * 
 * This example shows how to customize the BFF server with:
 * - Custom CORS configuration
 * - Custom error handling
 * - Custom middleware
 * - Custom routes alongside BFF routes
 */

import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { createApp, initializeRedis } from '../index.js';

dotenv.config();

async function main() {
  try {
    console.log('🚀 Starting Customized BFF Server...\n');

    // Initialize Redis
    await initializeRedis();

    // Create the base BFF app
    const bffApp = createApp();

    // Create a new Express app to add custom middleware
    const app = express();

    // Custom CORS configuration (restrict to specific origins)
    app.use(cors({
      origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
      credentials: true
    }));

    // Custom request logging middleware
    app.use((req, res, next) => {
      const start = Date.now();
      res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`);
      });
      next();
    });

    // Use the BFF app as middleware
    app.use(bffApp);

    // Add custom routes (after BFF routes)
    app.get('/custom/endpoint', (req, res) => {
      res.json({ message: 'Custom endpoint works!' });
    });

    // Start server
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`✅ Customized BFF Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

main();
