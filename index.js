import { createApp } from './src/app.js';
import authRoutes from './src/routes/authRoutes.js';
import dataSourceRoutes from './src/routes/dataSourceRoutes.js';
import resolverRoutes from './src/routes/resolverRoutes.js';
import { validateRequest } from './src/middleware/validationMiddleware.js';
import { dataSourceManager } from './src/datasources/dataSourceManager.js';
import { executeResolver, executeUnitResolver, executePipelineResolver } from './src/services/resolverService.js';
import { 
  initializeRedis, 
  getFromCache, 
  setInCache, 
  deleteFromCache, 
  clearCacheByPattern, 
  isRedisConnectedStatus, 
  disconnectRedis 
} from './src/services/cacheService.js';

export { 
  createApp, 
  authRoutes, 
  dataSourceRoutes,
  resolverRoutes,
  validateRequest, 
  dataSourceManager,
  executeResolver,
  executeUnitResolver,
  executePipelineResolver,
  initializeRedis,
  getFromCache,
  setInCache,
  deleteFromCache,
  clearCacheByPattern,
  isRedisConnectedStatus,
  disconnectRedis
}; 

// Default export for convenience
export default { 
  createApp, 
  authRoutes, 
  dataSourceRoutes,
  resolverRoutes,
  validateRequest, 
  dataSourceManager,
  executeResolver,
  executeUnitResolver,
  executePipelineResolver,
  initializeRedis,
  getFromCache,
  setInCache,
  deleteFromCache,
  clearCacheByPattern,
  isRedisConnectedStatus,
  disconnectRedis
};
