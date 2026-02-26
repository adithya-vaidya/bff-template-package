# Changelog

All notable changes to @apphelix/bff-core project will be documented in this file.

## [1.0.0] - 2024-01-15

### Added

#### Authentication System
- JWT-based authentication with access and refresh tokens
- Login endpoint with username/password validation
- Register endpoint with duplicate user checking
- Logout endpoint with token blacklist
- Refresh token endpoint for generating new access tokens
- Configurable token expiration times (JWT_EXPIRY, REFRESH_TOKEN_EXPIRY)

#### DataSource Plugin Architecture
- AppSync-like datasource routing system
- Environment-based plugin discovery (DATASOURCE_* pattern)
- Dynamic datasource registration and unregistration
- Support for multiple backend services
- Automatic retry logic with exponential backoff
- Case-insensitive datasource lookups
- List all available datasources endpoint

#### Caching System
- Redis-based response caching with TTL
- Graceful degradation when Redis unavailable
- Cache hit/miss tracking in response metadata
- Cache deletion and pattern-based clearing
- Configurable default TTL (CACHE_TTL)

#### Request Validation
- Joi-based validation middleware
- Conditional field validation (e.g., body required for POST/PUT/PATCH)
- Detailed error responses with validation messages
- Authentication request validation (login, register, refresh-token)
- DataSource request validation with caching parameters

#### Middleware & Core
- CORS support with configurable origins
- JSON and URL-encoded body parsing
- Global error handling middleware
- Health check endpoint (/health)
- 404 handler for undefined routes

#### Documentation
- Comprehensive README with quick start guide
- API reference for all endpoints
- Security guidelines (SECURITY.md)
- Project structure documentation
- Environment variables reference

### Technical Details

#### Dependencies (Peer)
- express: ^5.0.0 || ^4.18.0
- cors: ^2.8.0
- axios: ^1.0.0
- joi: ^18.0.0
- jsonwebtoken: ^9.0.0
- redis: ^4.0.0 (optional)
- dotenv: ^17.0.0

#### Features
- ES Module support (type: "module")
- Factory pattern for app creation (createApp)
- Server startup sequence: dotenv → Redis init → app creation
- Lazy initialization of DataSourceManager
- Module-level functional cache API

#### Default Configuration
- JWT expiry: 24 hours
- Refresh token expiry: 7 days
- Cache TTL: 3600 seconds (1 hour)
- Datasource timeout: 5000ms
- Datasource retry count: 3

### Known Limitations

- User authentication uses in-memory dummy users (not production-ready)
- Passwords are stored plaintext (should be hashed with bcrypt)
- Token blacklist is in-memory only (use Redis in production)
- No built-in rate limiting (should add express-rate-limit)
- No request logging middleware (should add morgan or similar)
- No authentication middleware for protected routes (should implement)

### Security Notes

See SECURITY.md for critical security considerations before production use.

---

## Future Enhancements

### v1.1.0 (Planned)

- [ ] Request logging middleware (morgan integration)
- [ ] Rate limiting middleware (express-rate-limit integration)
- [ ] Authentication middleware for protected routes
- [ ] JWT token validation middleware
- [ ] Database abstraction layer
- [ ] Password hashing with bcrypt
- [ ] API key authentication option
- [ ] OAuth2 integration
- [ ] Two-factor authentication (2FA)
- [ ] Audit logging

### v1.2.0 (Planned)

- [ ] GraphQL datasource support
- [ ] Request/response transformation middleware
- [ ] Circuit breaker pattern for datasource calls
- [ ] Service-to-service authentication (mTLS)
- [ ] API versioning support
- [ ] WebSocket support for real-time features
- [ ] Metrics and monitoring integration
- [ ] APM (Application Performance Monitoring) support

### v2.0.0 (Planned)

- [ ] TypeScript rewrite
- [ ] Plugin system for extensibility
- [ ] Multiple database dialects support
- [ ] Microservices mesh integration
- [ ] Advanced security features (OWASP compliance)
- [ ] Performance optimizations
- [ ] Breaking changes for major improvements

---

## Migration Guides

### Upgrading from template_for_BFF

If you're using the template_for_BFF project and want to upgrade to @apphelix/bff-core:

1. **Remove local code:**
   ```bash
   rm -rf src/
   ```

2. **Install package:**
   ```bash
   npm install @apphelix/bff-core
   ```

3. **Update server.js:**
   ```javascript
   import { createApp, initializeRedis } from '@apphelix/bff-core';
   // ... (see README for full example)
   ```

4. **Keep .env configuration** - It's fully compatible with the new package

---

## Contributors

- Adithya Vaidya (Initial development)

---

## License

ISC
