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
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      req.user = verifyToken(token);
      return next();
    } catch {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  }

  if (req.session?.user) {
    req.user = req.session.user;
    return next();
  }

  return res.status(401).json({ message: 'Unauthorized' });
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    next();
  };
}
  
