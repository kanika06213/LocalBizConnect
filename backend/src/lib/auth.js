import jwt from 'jsonwebtoken';

  const JWT_SECRET = process.env.JWT_SECRET || 'fallback_dev_secret';

  export function signToken(payload) {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
  }

  export function verifyToken(token) {
    return jwt.verify(token, JWT_SECRET);
  }

export function protect(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const token = authHeader.slice(7);
    try {
      req.user = verifyToken(token);
      next();
    } catch {
      res.status(401).json({ message: 'Invalid or expired token' });
    }
  }

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    next();
  };
}
  
