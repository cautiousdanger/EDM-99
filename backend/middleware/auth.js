import jwt from 'jsonwebtoken';

// JWT Secret - use environment variable in production
const JWT_SECRET = process.env.JWT_SECRET || 'edm-secure-secret-key-change-in-production-2024';

/**
 * Authentication middleware - verifies JWT token
 * Fixes: Finding #3 (No Authorization Bearer Token Required)
 */
export const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                error: 'Authentication required',
                message: 'Please provide a valid Bearer token'
            });
        }

        const token = authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                error: 'Authentication required',
                message: 'Token not provided'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                error: 'Token expired',
                message: 'Please login again'
            });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                error: 'Invalid token',
                message: 'Please provide a valid token'
            });
        }
        return res.status(401).json({
            error: 'Authentication failed',
            message: 'Unable to authenticate'
        });
    }
};

/**
 * Optional authentication - attaches user if token present, continues otherwise
 */
export const optionalAuth = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            if (token) {
                const decoded = jwt.verify(token, JWT_SECRET);
                req.user = decoded;
            }
        }
        next();
    } catch (error) {
        // Continue without authentication
        next();
    }
};

/**
 * Admin only middleware - requires admin role
 * Fixes: Finding #4 (Broken Access Control on Admin Panel)
 */
export const adminOnly = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            error: 'Authentication required',
            message: 'Please login first'
        });
    }

    if (req.user.role !== 'admin') {
        return res.status(403).json({
            error: 'Access denied',
            message: 'Admin privileges required'
        });
    }

    next();
};

export default { authenticate, optionalAuth, adminOnly };
