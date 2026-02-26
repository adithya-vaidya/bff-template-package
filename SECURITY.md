# Security Guidelines

This document outlines important security considerations when using @apphelix/bff-core.

## ⚠️ Critical Security Items

### 1. JWT Secrets

**Never use default secrets in production.**

```env
# ❌ BAD - Default/weak secrets
JWT_SECRET=your-super-secret-jwt-key-change-in-production
REFRESH_TOKEN_SECRET=your-super-secret-refresh-key-change-in-production

# ✅ GOOD - Strong, unique secrets
JWT_SECRET=5x!9$K@mP2#nQ7vL8bJ%cX4yZ&fG1rH^w3tU6jE*0
REFRESH_TOKEN_SECRET=aB9$kL@mN7#oP2*qR%sT&uV4wX5yZ!cD3eF8gH1jK
```

Generate strong secrets:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. Password Storage

**Current implementation uses plaintext passwords (demo only).**

Replace with bcrypt in production:

```javascript
import bcrypt from 'bcryptjs';

// Hashing (on registration)
const hashedPassword = await bcrypt.hash(password, 10);

// Verification (on login)
const isValidPassword = await bcrypt.compare(password, hashedPassword);
```

### 3. Token Blacklist

**Current implementation uses in-memory blacklist (lost on server restart).**

For production, store blacklist in Redis:

```javascript
// In logout handler
const tokenExpiryTime = decoded.exp - Math.floor(Date.now() / 1000);
await redisClient.setEx(`blacklist:${token}`, tokenExpiryTime, 'true');

// In protected routes
const isBlacklisted = await redisClient.get(`blacklist:${token}`);
if (isBlacklisted) throw new Error('Token has been revoked');
```

### 4. User Database

**Current implementation uses in-memory dummy users.**

Connect to a real database (PostgreSQL, MongoDB, etc.):

```javascript
import { database } from './db-connection.js';

const user = await database.users.findByUsername(username);
if (!user) throw new Error('User not found');

const passwordMatch = await bcrypt.compare(password, user.hashedPassword);
```

### 5. HTTPS in Production

**Always use HTTPS for production deployments.**

```javascript
import https from 'https';
import fs from 'fs';

const options = {
  key: fs.readFileSync('./certs/private-key.pem'),
  cert: fs.readFileSync('./certs/certificate.pem')
};

https.createServer(options, app).listen(443);
```

### 6. CORS Configuration

**Default CORS allows all origins. Restrict in production:**

```javascript
import { createApp } from '@apphelix/bff-core';

const app = createApp();

// Restrict CORS to specific origins
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true
}));
```

### 7. Rate Limiting

**Implement rate limiting to prevent brute force attacks:**

```bash
npm install express-rate-limit
```

```javascript
import rateLimit from 'express-rate-limit';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: 'Too many login attempts, please try again later'
});

router.post('/login', loginLimiter, authenticateUser);
```

### 8. Input Validation

**All inputs are validated via Joi schemas (enabled by default).**

Ensure custom validators follow same patterns:

```javascript
import Joi from 'joi';

const customSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required().lowercase()
});
```

### 9. Sensitive Data in Logs

**Be careful not to log sensitive information:**

```javascript
// ❌ DON'T log tokens or passwords
console.log(`User logged in: ${token}`);

// ✅ DO log safe information
console.log(`User logged in: ${userID}`);
```

### 10. Environment Variables

**Store sensitive data in environment variables, never in code:**

```javascript
// ❌ BAD
const JWT_SECRET = 'hardcoded-secret';

// ✅ GOOD
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret';
```

### 11. DataSource Security

**Secure datasource connections:**

```env
# Use HTTPS for datasource URLs
DATASOURCE_USER_SERVICE=http|https://api.example.com|5000|3

# Use authentication tokens if required
# Store tokens in environment variables
DATASOURCE_AUTH_TOKEN=Bearer eyJhbGciOiJIUzI1NiIs...
```

### 12. Redis Security

**Secure Redis connection:**

```env
# Use Redis with password authentication
REDIS_URL=redis://:password@localhost:6379

# Use TLS for remote Redis
REDIS_URL=rediss://:password@redis.example.com:6379
```

## Security Checklist

- [ ] Change all default JWT secrets
- [ ] Implement bcrypt for password hashing
- [ ] Use real database for user storage
- [ ] Store token blacklist in Redis
- [ ] Enable HTTPS for production
- [ ] Restrict CORS origins
- [ ] Implement rate limiting
- [ ] Use environment variables for secrets
- [ ] Enable comprehensive logging (without sensitive data)
- [ ] Implement request logging/monitoring
- [ ] Set up alerts for suspicious activity
- [ ] Use OWASP best practices
- [ ] Conduct security audit before production
- [ ] Set up WAF (Web Application Firewall)
- [ ] Implement DDoS protection

## Reporting Security Issues

If you discover a security vulnerability, please email security@apphelix.com instead of using the issue tracker.

## Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [Express.js Security Tips](https://expressjs.com/en/advanced/best-practice-security.html)
