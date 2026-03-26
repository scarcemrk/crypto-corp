import 'dotenv/config';
import app from './app.js';
import { connectDB } from '../config/db.js';
import { startIndexer } from './indexer/vestingIndexer.js';

const PORT = process.env.PORT || 5000;

const start = async () => {
 try {
  await connectDB();
  await startIndexer();

  app.listen(PORT, () => {
   console.log(`Server running on port ${PORT}`);
  });
 } catch (error) {
  console.error('Server startup error:', error);
  process.exit(1);
 }
};

start();
