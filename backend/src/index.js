import 'dotenv/config';
  import app, { connectDB } from './app.js';

  const PORT = process.env.PORT || 5000;

  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`LocalBizConnect API running on http://localhost:${PORT}`);
      });
    })
    .catch(err => {
      console.error('Failed to connect to MongoDB:', err.message);
      process.exit(1);
    });
  