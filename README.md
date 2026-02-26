# @apphelix/bff-core

Production-ready **Backend-for-Frontend (BFF)** library with JWT authentication, AppSync-like datasource routing, and optional Redis caching.

## Features

✨ **JWT Authentication** - Login, register, logout, refresh token flows with configurable expiry  
🔌 **Plugin DataSource System** - Dynamic routing to multiple backend services (similar to AWS AppSync)  
⚡ **Redis Caching** - Optional response caching with TTL and graceful degradation  
🛡️ **Request Validation** - Joi-based validation with conditional field requirements  
📦 **Zero Configuration** - Environment-based plugin discovery (DATASOURCE_* pattern)  
🎯 **Production Ready** - Error handling, logging, retry logic with exponential backoff  

## Installation

```bash
npm install @apphelix/bff-core express cors axios joi jsonwebtoken redis dotenv
```

All packages except `redis` are required. `redis` is optional (caching will gracefully degrade if unavailable).

## Quick Start

### 1. Create a server file

```javascript
// server.js
import dotenv from 'dotenv';
import { createApp, initializeRedis } from '@apphelix/bff-core';

// 1. Load environment variables first
dotenv.config();

// 2. Initialize Redis (optional, will gracefully degrade if unavailable)
await initializeRedis();

// 3. Create Express app
const app = createApp();

// 4. Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 BFF Server running on http://localhost:${PORT}`);
});
```

### 2. Configure environment variables

Create a `.env` file:

```env
# Server
PORT=3000

# JWT Configuration
JWT_SECRET=your-secure-jwt-secret-change-in-production
JWT_EXPIRY=24h
REFRESH_TOKEN_SECRET=your-secure-refresh-secret-change-in-production
REFRESH_TOKEN_EXPIRY=7d

# DataSources (format: DATASOURCE_<NAME>=<TYPE>|<BASE_URL>|<TIMEOUT>|<RETRY_COUNT>)
DATASOURCE_USER_SERVICE=http|https://jsonplaceholder.typicode.com|5000|3
DATASOURCE_POST_SERVICE=http|https://jsonplaceholder.typicode.com|5000|3

# Redis (optional, caching is disabled if unavailable)
REDIS_URL=redis://localhost:6379
CACHE_TTL=3600
```

## API Reference

### Authentication Routes

#### POST `/auth/login`
Authenticate user with credentials.

**Request:**
```json
{
  "username": "admin",
  "password": "password123"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": 1,
      "username": "admin",
      "email": "admin@example.com",
      "name": "Administrator"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": "24h"
  }
}
```

#### POST `/auth/register`
Register new user account.

**Request:**
```json
{
  "username": "newuser",
  "password": "password123",
  "email": "user@example.com",
  "name": "New User"
}
```

#### POST `/auth/logout`
Logout and blacklist token.

**Request:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### POST `/auth/refresh-token`
Get new access token using refresh token.

**Request:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### DataSource Routes

#### GET `/api/datasources`
List all available datasources.

**Response:**
```json
{
  "status": "success",
  "data": {
    "total": 2,
    "datasources": [
      {
        "name": "USER_SERVICE",
        "type": "http",
        "baseUrl": "https://jsonplaceholder.typicode.com",
        "timeout": 5000,
        "retryCount": 3
      },
      {
        "name": "POST_SERVICE",
        "type": "http",
        "baseUrl": "https://jsonplaceholder.typicode.com",
        "timeout": 5000,
        "retryCount": 3
      }
    ]
  }
}
```

#### POST `/api/datasources/call`
Call a datasource with optional caching.

**Request:**
```json
{
  "datasource": "USER_SERVICE",
  "method": "GET",
  "path": "/users/1",
  "headers": {},
  "params": null,
  "isToBeCached": true,
  "cachingKeys": "users:1"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "name": "Leanne Graham",
    "email": "Sincere@april.biz"
  },
  "datasource": "USER_SERVICE",
  "meta": {
    "statusCode": 200,
    "timestamp": "2024-01-15T10:30:00.000Z",
    "fromCache": false,
    "cached": true,
    "cacheKey": "users:1"
  }
}
```

#### POST `/api/datasources/register`
Register new datasource at runtime.

**Request:**
```json
{
  "name": "NEW_SERVICE",
  "type": "http",
  "baseUrl": "https://api.example.com",
  "timeout": 5000,
  "retryCount": 3
}
```

#### POST `/api/datasources/unregister`
Unregister a datasource.

**Request:**
```json
{
  "name": "USER_SERVICE"
}
```

### AppSync-like Resolver Routes

#### POST `/api/resolvers`
Execute a resolver (unit or pipeline) similar to AWS AppSync resolvers.

**Unit Resolver (Single Datasource Call):**
```json
{
  "type": "unit",
  "datasource": "USER_SERVICE",
  "method": "GET",
  "path": "/users/1",
  "isToBeCached": true,
  "cachingKeys": "users:1"
}
```

**Pipeline Resolver (Multiple Calls with Context Passing):**
```json
{
  "type": "pipeline",
  "steps": [
    {
      "name": "getUser",
      "datasource": "USER_SERVICE",
      "method": "GET",
      "path": "/users/1"
    },
    {
      "name": "getUserPosts",
      "datasource": "POST_SERVICE",
      "method": "GET",
      "path": "/posts?userId=$prev.id"
    }
  ]
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "title": "Post Title",
    "content": "Post content..."
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00.000Z",
    "type": "pipeline",
    "resolverChain": [
      {
        "name": "getUser",
        "success": true,
        "datasource": "USER_SERVICE",
        "fromCache": false
      },
      {
        "name": "getUserPosts",
        "success": true,
        "datasource": "POST_SERVICE",
        "fromCache": false
      }
    ]
  }
}
```

#### POST `/api/resolvers/test`
Test a resolver without caching (for debugging pipeline execution).

#### GET `/api/resolvers/docs`
Get resolver documentation and detailed examples.

## Resolvers (AppSync-like)

The BFF now supports AppSync-style resolvers with two types:

### Unit Resolvers
Single datasource call - perfect for simple requests.

### Pipeline Resolvers
Multiple datasource calls in sequence with:
- **Variable substitution** - Reference outputs from previous steps or input fields
- **Error handling** - Fail fast or continue on errors
- **Caching** - Cache individual steps or entire pipeline result

### Variable Substitution

Inside pipeline steps, you can reference:
- `$prev` - Output from previous step
- `$steps.stepName` - Output from specific named step
- `$input.fieldName` - Input field from request

**Example:**
```json
{
  "type": "pipeline",
  "userId": 123,
  "steps": [
    {
      "name": "getUser",
      "datasource": "USER_SERVICE",
      "path": "/users/$input.userId"
    },
    {
      "name": "getUserPosts",
      "datasource": "POST_SERVICE",
      "path": "/posts?userId=$prev.id"
    },
    {
      "name": "getComments",
      "datasource": "COMMENT_SERVICE",
      "path": "/comments?postId=$steps.getUserPosts[0].id"
    }
  ]
}
```

For full resolver documentation and advanced examples, see [RESOLVER_SYSTEM.md](./RESOLVER_SYSTEM.md).

## DataSource Configuration

DataSources are configured via environment variables with support for **three types**: HTTP/HTTPS (REST APIs), GraphQL, and direct Database connections.

**Format:**
```
DATASOURCE_<NAME>=<TYPE>|<CONNECTION_STRING>|<TIMEOUT_MS>|<RETRY_COUNT>
```

### Supported Types

1. **HTTP/HTTPS** - RESTful APIs via axios
2. **GraphQL** - GraphQL endpoints 
3. **Database** - Direct database connections (PostgreSQL, MySQL, MongoDB)

### Configuration Examples

```env
# HTTP/HTTPS REST API
DATASOURCE_USER_SERVICE=http|https://api.example.com|5000|3

# GraphQL endpoint
DATASOURCE_GRAPHQL_API=graphql|https://api.example.com/graphql|8000|2

# PostgreSQL database
DATASOURCE_USER_DB=database|postgresql://user:pass@localhost:5432/mydb|5000|3

# MySQL database
DATASOURCE_PRODUCT_DB=database|mysql://user:pass@localhost:3306/mydb|5000|3

# MongoDB database
DATASOURCE_MONGO_DB=database|mongodb://user:pass@localhost:27017/mydb|5000|3
```

### Database Requirements

For database datasources, install the appropriate driver:

```bash
# PostgreSQL
npm install pg

# MySQL
npm install mysql2

# MongoDB
npm install mongodb
```

For comprehensive documentation on all datasource types including examples and configuration options, see [DATASOURCE_TYPES.md](./DATASOURCE_TYPES.md).

## Caching

Caching is optional and requires Redis. If Redis is unavailable, the system gracefully degrades and caching is disabled.

### Enable Caching for a Request

```bash
curl -X POST http://localhost:3000/api/datasources/call \
  -H "Content-Type: application/json" \
  -d '{
    "datasource": "USER_SERVICE",
    "method": "GET",
    "path": "/users/1",
    "isToBeCached": true,
    "cachingKeys": "users:1"
  }'
```

### Cache Functions

All cache functions are exported from the package:

```javascript
import {
  initializeRedis,
  getFromCache,
  setInCache,
  deleteFromCache,
  clearCacheByPattern,
  isRedisConnectedStatus,
  disconnectRedis
} from '@apphelix/bff-core';

// Check if Redis is connected
if (isRedisConnectedStatus()) {
  const data = await getFromCache('users:1');
}

// Custom caching
await setInCache('custom:key', { foo: 'bar' }, 3600);
await deleteFromCache('custom:key');
await clearCacheByPattern('users:*');
```

## Project Structure

```
index.js                          # Package exports
src/
  app.js                          # Express app factory (createApp)
  routes/
    authRoutes.js                # Authentication endpoints
    dataSourceRoutes.js          # DataSource endpoints
  controllers/
    authController.js            # Auth handlers
    dataSourceController.js      # DataSource handlers
  services/
    authService.js               # Auth business logic
    cacheService.js              # Cache operations
  datasources/
    dataSourceManager.js         # Plugin loader & router
  validators/
    loginValidator.js            # Auth request schemas
    dataSourceValidator.js       # DataSource request schema
  middleware/
    validationMiddleware.js      # Joi validation wrapper
```

## Security Considerations

⚠️ **Important Security Notes:**

1. **JWT Secrets** - Change `JWT_SECRET` and `REFRESH_TOKEN_SECRET` in production
2. **Password Storage** - Replace dummy user storage with real database and bcrypt hashing
3. **Token Blacklist** - In-memory blacklist is for demo only; use Redis in production
4. **HTTPS** - Always use HTTPS for production deployments
5. **CORS** - Configure CORS origins appropriately for your frontend domains
6. **Rate Limiting** - Implement rate limiting for auth endpoints in production

See [SECURITY.md](./SECURITY.md) for detailed security guidelines.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `JWT_SECRET` | (generated) | Secret for signing access tokens |
| `JWT_EXPIRY` | `24h` | Access token expiration time |
| `REFRESH_TOKEN_SECRET` | (generated) | Secret for signing refresh tokens |
| `REFRESH_TOKEN_EXPIRY` | `7d` | Refresh token expiration time |
| `REDIS_URL` | `redis://localhost:6379` | Redis connection string |
| `CACHE_TTL` | `3600` | Cache time-to-live in seconds |
| `DATASOURCE_*` | (none) | Plugin datasources (format: TYPE\|URL\|TIMEOUT\|RETRIES) |

## Examples

See [examples/](./examples/) directory for complete working examples:

- `examples/basic-server.js` - Minimal setup
- `examples/with-auth.js` - With authentication flows
- `examples/with-caching.js` - With Redis caching

## License

ISC

## Contributing

Contributions welcome! Please read our contributing guidelines before submitting PRs.

## Support

For issues, questions, or feature requests, please open an issue on [GitHub](https://github.com/your-org/bff-core/issues).
