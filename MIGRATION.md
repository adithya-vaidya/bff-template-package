# Migration Guide: From template_for_BFF to @apphelix/bff-core

This guide helps you understand how the project has been refactored from a single application template into a reusable npm package.

## 📊 Architecture Comparison

### Before: template_for_BFF (Application)
```
template_for_BFF/
├── server.js              ← Application entry point
├── example/
│   └── server.js          ← Example usage
├── package.json           ← Application dependencies
├── src/
│   ├── app.js             ← Express app with all logic
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── datasources/
│   ├── validators/
│   └── middleware/
└── index.js               ← App exports only
```

**Purpose:** Standalone application template  
**Scope:** One use-case at a time  
**Reusability:** Low (users copy the entire folder)  
**Maintenance:** Changes affect all users' copies

### After: bff-core (Reusable Package)
```
bff-core/
├── package.json           ← Package metadata
├── index.js               ← Package public API
├── src/                   ← Library code (published to npm)
│   ├── app.js
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── datasources/
│   ├── validators/
│   └── middleware/
├── examples/              ← Usage examples
│   ├── basic-server.js
│   └── advanced-server.js
├── .env.example           ← Configuration template
├── README.md              ← User documentation
├── SECURITY.md            ← Security guidelines
└── CHANGELOG.md           ← Version history
```

**Purpose:** Reusable library published to npm  
**Scope:** Multiple projects using the same core  
**Reusability:** High (single `npm install`)  
**Maintenance:** Centralized (one source of truth)

## 🔄 Key Refactoring Changes

### 1. **Entry Point**

**Before (template_for_BFF):**
```javascript
// server.js - Directly references src/app.js
import dotenv from 'dotenv';
import { createApp } from './src/app.js';

dotenv.config();
const app = createApp();
// ...
```

**After (bff-core):**
```javascript
// Consumer project - Imports from npm package
import dotenv from 'dotenv';
import { createApp, initializeRedis } from '@apphelix/bff-core';

dotenv.config();
await initializeRedis();
const app = createApp();
// ...
```

### 2. **Example Server**

**Before (template_for_BFF):**
```javascript
// example/server.js - Complex, shows integration
// ... 50+ lines with custom setup
```

**After (bff-core):**
```javascript
// examples/basic-server.js - Simple, clear usage
// ... 20 lines showing how to use the package
```

### 3. **Dependencies**

**Before (template_for_BFF):**
```json
{
  "dependencies": {
    "express": "^5.2.1",
    "cors": "^2.8.6",
    "axios": "^1.13.5",
    // All dependencies bundled
  }
}
```

**After (bff-core):**
```json
{
  "peerDependencies": {
    "express": "^5.0.0 || ^4.18.0",
    "cors": "^2.8.0",
    // Consumer installs these
  }
}
```

### 4. **Documentation**

**Before:**
- Single README in template project
- Mixed with application-specific content

**After:**
- Comprehensive README with API docs
- Separate SECURITY.md with production checklist
- CHANGELOG.md with roadmap
- Clear examples directory

## 📦 Installation Paths

### Using the Original Template (Old Way)
```bash
# Clone the entire repository
git clone <repo-url>
cd template_for_BFF
npm install
npm start
```

### Using the New Package (New Way)
```bash
# Create new project directory
mkdir my-bff-project
cd my-bff-project
npm init -y
npm install @apphelix/bff-core

# Create server.js using example
cp node_modules/@apphelix/bff-core/examples/basic-server.js server.js
npm start
```

## 🎯 Feature Parity

| Feature | template_for_BFF | bff-core | Status |
|---------|------------------|----------|--------|
| JWT Authentication | ✅ | ✅ | Identical |
| DataSource Plugin System | ✅ | ✅ | Identical |
| Redis Caching | ✅ | ✅ | Identical |
| Request Validation | ✅ | ✅ | Identical |
| Express App Factory | ✅ | ✅ | Identical |
| Environment-based Config | ✅ | ✅ | Identical |
| Retry Logic | ✅ | ✅ | Identical |
| CORS Support | ✅ | ✅ | Identical |

**Code Quality:** Improved (added JSDoc, better comments)  
**Documentation:** Greatly improved (added guides, security, changelog)

## 🔄 Migrating from template_for_BFF

### Option 1: Keep Using template_for_BFF (Deprecated)
- Still works, all features available
- Won't receive updates
- Will eventually be removed

### Option 2: Upgrade to bff-core (Recommended)

**Step 1: Update package.json**
```json
{
  "dependencies": {
    "@apphelix/bff-core": "^1.0.0",
    "express": "^5.2.1",
    "cors": "^2.8.6",
    "axios": "^1.13.5",
    "joi": "^18.0.2",
    "jsonwebtoken": "^9.0.3",
    "redis": "^5.11.0",
    "dotenv": "^17.3.1"
  }
}
```

**Step 2: Update server.js**
```javascript
import dotenv from 'dotenv';
import { createApp, initializeRedis } from '@apphelix/bff-core';

dotenv.config();
await initializeRedis();

const app = createApp();
const PORT = process.env.PORT || 3000;
app.listen(PORT);
```

**Step 3: Remove local src/**
```bash
rm -rf src/
```

**Step 4: Keep .env unchanged**
```bash
# Your existing .env works as-is
# DATASOURCE_* format unchanged
# JWT configuration unchanged
```

**Step 5: Install and run**
```bash
npm install
npm start
```

## 📊 Benefits of Refactoring

### For Users
| Aspect | Before | After |
|--------|--------|-------|
| **Setup Time** | Copy entire folder | `npm install` |
| **Update Process** | Manual copy/merge | `npm update` |
| **Version Control** | Full template in repo | Single package declaration |
| **Disk Space** | ~200KB per project | ~50KB per project |
| **Code Duplication** | High (copies in every project) | None (single source) |

### For Maintainers
| Aspect | Before | After |
|--------|--------|-------|
| **Bug Fixes** | Update each copy separately | Single npm publish |
| **Feature Requests** | Manage multiple versions | Semantic versioning |
| **Documentation** | In each template | Centralized in package |
| **Testing** | In application context | In library context |

## 🚀 What's New in bff-core

1. **Peer Dependencies** - Cleaner dependency management
2. **Factory Pattern** - Better for app composition
3. **Lazy Initialization** - Better environment handling
4. **Multiple Examples** - Different use cases shown
5. **Comprehensive Docs** - README, SECURITY, CHANGELOG
6. **JSDoc Comments** - Better IDE support
7. **Graceful Degradation** - Redis is truly optional
8. **Semantic Versioning** - Clear version history

## 🔐 Breaking Changes

None! The public API is **100% backward compatible** with template_for_BFF.

All existing environment variables work identically:
- `JWT_SECRET`, `JWT_EXPIRY`
- `DATASOURCE_*` pattern
- `REDIS_URL`, `CACHE_TTL`
- Route endpoint paths unchanged

## 📝 Comparison Table

```
Aspect                    | template_for_BFF | bff-core
--------------------------|------------------|----------
Package Type              | Application      | Library
Distribution              | Git repository   | npm package
Version Management        | Manual/Git tags  | Semantic Versioning
Dependency Management     | Direct/bundled   | Peer dependencies
Code Duplication          | High             | None
Setup Complexity          | Copy folder      | npm install
Update Process            | Manual           | npm update
IDE Support               | Basic            | Full (JSDoc)
Security Documentation    | None             | SECURITY.md
API Documentation         | Basic README     | Comprehensive
Examples                  | One example      | Multiple examples
Maintainability           | Per instance     | Centralized
Production Readiness      | Good             | Excellent
```

## 🎓 For Developers

### If you want to:

**Contribute to the core library:**
- Work in `bff-core/src/`
- Submit PRs to the main repo
- Changes benefit all users

**Use in your project:**
- Install `@apphelix/bff-core`
- Create your own `server.js`
- No need to maintain core library

**Create a customized variant:**
- Fork `bff-core` on GitHub
- Modify to your needs
- Publish as `@your-org/bff-core`

## 📞 Support

### For template_for_BFF issues:
- Use locally, make changes locally
- Not tracked for updates

### For bff-core issues:
- Report on [GitHub Issues](https://github.com/your-org/bff-core/issues)
- Receive updates via npm
- Benefit from community contributions

---

**Recommendation:** Upgrade to bff-core for ongoing updates, better documentation, and community support.

**Questions?** See [README.md](./README.md) or [SECURITY.md](./SECURITY.md)
