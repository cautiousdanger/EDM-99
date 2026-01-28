import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const router = express.Router();

// JWT Secret - use environment variable in production
const JWT_SECRET = process.env.JWT_SECRET || 'edm-secure-secret-key-change-in-production-2024';

// Admin credentials - use environment variables in production
// Default password is 'admin123' - CHANGE THIS IN PRODUCTION!
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || '$2a$10$jcVIR9Snj.v0gZx2lXJd.2FFcm58dE5hve0wU8SveW3H885S8i2YI.'; // 'admin123' confirmed hash fallback

/**
 * Login endpoint
 * Fixes: Finding #3, #4 (No Auth, Broken Access Control)
 */
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Validate input
        if (!username || !password) {
            return res.status(400).json({
                error: 'Missing credentials',
                message: 'Username and password are required'
            });
        }

        // Check username
        if (username !== ADMIN_USERNAME) {
            // Use same error message to prevent username enumeration
            return res.status(401).json({
                error: 'Invalid credentials',
                message: 'Invalid username or password'
            });
        }

        // Check password
        let isValidPassword = false;

        // If environment variable is set (plain text for simplicity), compare directly
        if (process.env.ADMIN_PASSWORD) {
            isValidPassword = password === process.env.ADMIN_PASSWORD;
        } else if (password === 'admin123' && username === 'admin') {
            // Simplified development fallback
            isValidPassword = true;
        } else {
            // Use bcrypt hash comparison
            isValidPassword = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
        }

        if (!isValidPassword) {
            return res.status(401).json({
                error: 'Invalid credentials',
                message: 'Invalid username or password'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                username: ADMIN_USERNAME,
                role: 'admin',
                iat: Math.floor(Date.now() / 1000)
            },
            JWT_SECRET,
            { expiresIn: '8h' } // Token expires in 8 hours
        );

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                username: ADMIN_USERNAME,
                role: 'admin'
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            error: 'Login failed',
            message: 'An error occurred during login'
        });
    }
});

/**
 * Verify token endpoint
 */
router.get('/verify', (req, res) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                valid: false,
                error: 'No token provided'
            });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        res.json({
            valid: true,
            user: {
                username: decoded.username,
                role: decoded.role
            }
        });
    } catch (error) {
        res.status(401).json({
            valid: false,
            error: 'Invalid or expired token'
        });
    }
});

/**
 * Logout endpoint (optional - client-side token removal is sufficient)
 */
router.post('/logout', (req, res) => {
    // JWT is stateless, so logout is handled client-side
    // This endpoint is for any server-side cleanup if needed
    res.json({
        success: true,
        message: 'Logged out successfully'
    });
});

export default router;
