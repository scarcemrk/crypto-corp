import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', routes);

app.use((error, req, res, next) => {
 console.error('Error:', error.message);
 res.status(error.status || 500).json({
  error: error.message || 'Internal server error'
 });
});

export default app;
