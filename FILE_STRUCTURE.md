# Package Structure Reference

Complete file listing and organization of the @apphelix/bff-core package.

## 📂 Directory Tree

```
bff-core/
│
├── 📄 package.json
│   ├─ Package metadata (name, version, description)
│   ├─ Peer dependencies declaration
│   ├─ Files to include in npm package
│   └─ ESM (ES Module) configuration
│
├── 📄 index.js
│   ├─ Package entry point (main export)
│   ├─ Named exports of all public APIs
│   └─ Default export object for convenience
│
├── 📄 README.md (410 lines)
│   ├─ Feature overview
│   ├─ Installation instructions
│   ├─ Quick start guide
│   ├─ Complete API reference
│   │  ├─ Auth routes
│   │  ├─ DataSource routes
│   │  └─ Cache functions
│   ├─ Configuration reference
│   ├─ Environment variables table
│   └─ Usage examples
│
├── 📄 SECURITY.md (220 lines)
│   ├─ 12 critical security items
│   ├─ Code examples for secure implementation
│   │  ├─ Strong secret generation
│   ├─ Password hashing with bcrypt
│   ├─ Production token blacklist strategy
│   ├─ HTTPS configuration
│   ├─ CORS restriction
│   ├─ Rate limiting setup
│   ├─ Security checklist (15 items)
│   ├─ OWASP best practices
│   └─ Security vulnerability reporting
│
├── 📄 CHANGELOG.md (180 lines)
│   ├─ Version 1.0.0 release notes
│   │  ├─ Features added
│   │  ├─ Technical details
│   │  ├─ Known limitations
│   │  └─ Security notes
│   ├─ Future roadmap
│   │  ├─ v1.1.0 planned features
│   │  ├─ v1.2.0 planned features
│   │  └─ v2.0.0 planned features
│   ├─ Migration guides
│   └─ Contributors list
│
├── 📄 MIGRATION.md (280 lines)
│   ├─ Before/after architecture
│   ├─ Refactoring overview
│   ├─ Installation path comparison
│   ├─ Feature parity table
│   ├─ Step-by-step migration guide
│   ├─ Benefits comparison
│   ├─ Non-breaking API compatibility
│   ├─ When to upgrade recommendations
│   └─ Developer workflow options
│
├── 📄 PACKAGE_CREATION_SUMMARY.md (180 lines)
│   ├─ Project completion status
│   ├─ Package location
│   ├─ Contents overview
│   ├─ Key features summary
│   ├─ Public API exports
│   ├─ Quick usage example
│   ├─ Documentation structure
│   ├─ Relationship to template_for_BFF
│   ├─ Next steps
│   └─ Design decisions explanation
│
├── 📄 .env.example
│   ├─ Port configuration
│   ├─ JWT secrets (with warnings)
│   ├─ Redis configuration
│   └─ DataSource examples
│       ├─ USER_SERVICE
│       ├─ POST_SERVICE
│       ├─ PHOTO_SERVICE
│       ├─ COMMENT_SERVICE
│       └─ TODO_SERVICE
│
├── 📁 src/
│   │
│   ├── 📄 app.js (45 lines)
│   │   └─ createApp() - Express app factory
│   │      ├─ CORS middleware
│   │      ├─ JSON/URL-encoded parsing
│   │      ├─ Health check endpoint
│   │      ├─ Route mounting
│   │      ├─ 404 and error handlers
│   │      └─ No side effects (safe for embedding)
│   │
│   ├── 📁 routes/
│   │   ├── 📄 authRoutes.js (24 lines)
│   │   │   ├─ POST /auth/login
│   │   │   ├─ POST /auth/register
│   │   │   ├─ POST /auth/logout
│   │   │   └─ POST /auth/refresh-token
│   │   │
│   │   └── 📄 dataSourceRoutes.js (28 lines)
│   │       ├─ GET /api/datasources
│   │       ├─ POST /api/datasources/call
│   │       ├─ POST /api/datasources/register
│   │       └─ POST /api/datasources/unregister
│   │
│   ├── 📁 controllers/
│   │   ├── 📄 authController.js (96 lines)
│   │   │   ├─ login handler
│   │   │   ├─ register handler
│   │   │   ├─ logout handler
│   │   │   └─ refreshToken handler
│   │   │
│   │   └── 📄 dataSourceController.js (162 lines)
│   │       ├─ call handler (with caching)
│   │       ├─ list handler
│   │       ├─ register handler
│   │       └─ unregister handler
│   │
│   ├── 📁 services/
│   │   ├── 📄 authService.js (172 lines)
│   │   │   ├─ JWT token generation
│   │   │   ├─ Password validation
│   │   │   ├─ User registration logic
│   │   │   ├─ Token refresh logic
│   │   │   └─ Token blacklist management
│   │   │
│   │   └── 📄 cacheService.js (148 lines)
│   │       ├─ initializeRedis()
│   │       ├─ getFromCache()
│   │       ├─ setInCache()
│   │       ├─ deleteFromCache()
│   │       ├─ clearCacheByPattern()
│   │       ├─ isRedisConnectedStatus()
│   │       └─ disconnectRedis()
│   │       └─ Graceful degradation if Redis unavailable
│   │
│   ├── 📁 datasources/
│   │   └── 📄 dataSourceManager.js (268 lines)
│   │       ├─ initializeDatasources() - Lazy load from env
│   │       ├─ getDatasource() - Case-insensitive lookup
│   │       ├─ listDatasources() - List all available
│   │       ├─ callDatasource() - Route + retry logic
│   │       ├─ registerDatasource() - Runtime registration
│   │       ├─ unregisterDatasource() - Runtime removal
│   │       └─ Exponential backoff retry strategy
│   │
│   ├── 📁 validators/
│   │   ├── 📄 loginValidator.js (22 lines)
│   │   │   ├─ loginSchema - username & password validation
│   │   │   ├─ registerSchema - full user details
│   │   │   └─ refreshTokenSchema - token validation
│   │   │
│   │   └── 📄 dataSourceValidator.js (23 lines)
│   │       ├─ Conditional body validation (POST/PUT/PATCH)
│   │       ├─ Conditional cachingKeys validation
│   │       └─ Method enum validation
│   │
│   └── 📁 middleware/
│       └── 📄 validationMiddleware.js (20 lines)
│           └─ validateRequest(schema) - Joi middleware wrapper
│
└── 📁 examples/
    ├── 📄 basic-server.js (47 lines)
    │   ├─ Minimal setup
    │   ├─ Load .env
    │   ├─ Initialize Redis
    │   ├─ Create app
    │   ├─ Start server
    │   └─ Display available endpoints
    │
    └── 📄 advanced-server.js (56 lines)
        ├─ Custom CORS configuration
        ├─ Request logging middleware
        ├─ Custom routes alongside BFF
        └─ Using BFF app as Express middleware
```

## 📊 Code Statistics

| Category | Count | LOC |
|----------|-------|-----|
| Source Files | 11 | ~1,200 |
| Documentation | 6 | ~1,400 |
| Examples | 2 | ~100 |
| Config/Metadata | 2 | ~70 |
| **Total** | **21** | **~2,800** |

## 🔑 Key Files Overview

### Core Library (src/)
- **Files:** 11
- **Purpose:** Reusable library code
- **Included in npm:** Yes
- **Total LOC:** ~1,200

### Documentation
- **Files:** 6
- **README.md:** User guide + API reference (410 lines)
- **SECURITY.md:** Production checklist (220 lines)
- **CHANGELOG.md:** Version history (180 lines)
- **MIGRATION.md:** Upgrade guide (280 lines)
- **PACKAGE_CREATION_SUMMARY.md:** Project overview (180 lines)
- **.env.example:** Configuration template

### Examples
- **Files:** 2
- **basic-server.js:** Minimal setup (47 lines)
- **advanced-server.js:** Custom middleware (56 lines)

### Configuration
- **package.json:** NPM metadata
- **index.js:** Public API exports

## 🎯 API Surface

### Exported Functions

```javascript
// App
export { createApp }           // Express app factory
export { authRoutes }          // Auth route handler
export { dataSourceRoutes }    // DataSource route handler

// Middleware
export { validateRequest }     // Joi validation wrapper

// Services
export { dataSourceManager }   // Plugin manager singleton
export { initializeRedis }     // Setup Redis connection
export { getFromCache }        // Get cache value
export { setInCache }          // Set cache value
export { deleteFromCache }     // Delete cache key
export { clearCacheByPattern } // Clear by pattern
export { isRedisConnectedStatus } // Check Redis status
export { disconnectRedis }     // Close Redis connection
```

### Route Endpoints

**Auth Routes:**
- `POST /auth/login`
- `POST /auth/register`  
- `POST /auth/logout`
- `POST /auth/refresh-token`

**DataSource Routes:**
- `GET /api/datasources`
- `POST /api/datasources/call`
- `POST /api/datasources/register`
- `POST /api/datasources/unregister`

**Health Check:**
- `GET /health`

## 🔨 Build/Release Artifacts

### Files Included in npm Package

```json
"files": [
  "src",
  "index.js",
  "README.md",
  "CHANGELOG.md",
  "SECURITY.md"
]
```

**Total npm package size:** ~50KB (minified)

### Files NOT Included in npm

- examples/ (too large, users can clone from GitHub)
- .env.example (users create their own)
- MIGRATION.md (documented in README)
- PACKAGE_CREATION_SUMMARY.md (only in repository)
- package-lock.json (not published)

## 🚀 Deployment Considerations

### For npm Registry

```bash
npm publish             # Publish to npmjs
npm view @apphelix/bff-core  # View versions
npm install @apphelix/bff-core  # Install latest
npm install @apphelix/bff-core@1.0.0  # Install specific version
```

### For CI/CD

```yaml
# GitHub Actions example
- uses: npm/npm-publish-and-release-action
  with:
    version: 1.0.0
    tag: latest
```

## 📋 Pre-Publishing Checklist

- [x] All source files present and working
- [x] README with API documentation  
- [x] SECURITY.md with best practices
- [x] CHANGELOG.md with version info
- [x] Examples showing usage
- [x] .env.example with defaults
- [x] package.json with correct metadata
- [x] JSDoc comments on functions
- [x] Peer dependencies declared
- [x] Files list configured correctly
- [x] No hardcoded secrets
- [x] License specified (ISC)

---

**Package Status:** ✅ Ready for npm publication  
**Last Updated:** January 2024  
**Maintainer:** Adithya Vaidya  
**License:** ISC
