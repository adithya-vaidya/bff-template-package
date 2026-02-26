/**
 * Example: Basic BFF Server using @apphelix/bff-core
 * 
 * This example shows how to use the bff-core package in a new project.
 * 
 * Installation:
 *   npm install @apphelix/bff-core express cors axios joi jsonwebtoken redis dotenv
 * 
 * Usage:
 *   node examples/basic-server.js
 */

import dotenv from 'dotenv';
import { createApp, initializeRedis } from '../index.js';

// Load environment variables from .env file
dotenv.config();

async function main() {
  try {
    console.log('🚀 Starting BFF Server...\n');

    // 1. Initialize Redis (optional - caching will degrade gracefully if unavailable)
    console.log('📦 Initializing Redis connection...');
    await initializeRedis();
    console.log('');

    // 2. Create Express app with all routes configured
    console.log('⚙️ Configuring Express app...');
    const app = createApp();
    console.log('');

    // 3. Start listening on configured port
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`✅ BFF Server running on http://localhost:${PORT}`);
      console.log('');
      console.log('📚 Available endpoints:');
      console.log('  Auth:');
      console.log(`    POST  http://localhost:${PORT}/auth/login`);
      console.log(`    POST  http://localhost:${PORT}/auth/register`);
      console.log(`    POST  http://localhost:${PORT}/auth/logout`);
      console.log(`    POST  http://localhost:${PORT}/auth/refresh-token`);
      console.log('');
      console.log('  DataSources:');
      console.log(`    GET   http://localhost:${PORT}/api/datasources`);
      console.log(`    POST  http://localhost:${PORT}/api/datasources/call`);
      console.log(`    POST  http://localhost:${PORT}/api/datasources/register`);
      console.log(`    POST  http://localhost:${PORT}/api/datasources/unregister`);
      console.log('');
      console.log('  Health:');
      console.log(`    GET   http://localhost:${PORT}/health`);
      console.log('');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

main();
