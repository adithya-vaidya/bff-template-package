import express from 'express';
import { authController } from '../controllers/authController.js';
import { loginSchema, registerSchema, refreshTokenSchema } from '../validators/loginValidator.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = express.Router();

/**
 * Authentication Routes
 */

// POST /auth/login - User login with username/password
router.post('/login', validateRequest(loginSchema), authController.login);

// POST /auth/register - Register new user
router.post('/register', validateRequest(registerSchema), authController.register);

// POST /auth/logout - Logout user and blacklist token
router.post('/logout', authController.logout);

// POST /auth/refresh-token - Get new access token using refresh token
router.post('/refresh-token', validateRequest(refreshTokenSchema), authController.refreshToken);

export default router;
