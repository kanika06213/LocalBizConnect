import { Router } from 'express';
  import bcrypt from 'bcryptjs';
  import { User } from '../models/User.js';
  import { signToken, protect } from '../middleware/auth.js';

  const router = Router();

  router.post('/auth/register', async (req, res) => {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: role || 'user' });
    req.session.user = buildSessionUser(user);
    const token = signToken({ userId: user._id, email: user.email, role: user.role });
    res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token,
    });
  });

  router.post('/auth/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

    req.session.user = buildSessionUser(user);
    const token = signToken({ userId: user._id, email: user.email, role: user.role });
    res.json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token,
    });
  });

  router.post('/auth/logout', (req, res) => {
    req.session.destroy(() => {
      res.clearCookie('localbizconnect.sid');
      res.json({ message: 'Logged out successfully' });
    });
  });

  router.get('/auth/me', protect, async (req, res) => {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
  });

  function buildSessionUser(user) {
    return {
      userId: String(user._id),
      email: user.email,
      role: user.role,
    };
  }

  export default router;
  
