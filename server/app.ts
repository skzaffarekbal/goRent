import dotenv from 'dotenv';
dotenv.config({ path: '.env' });

import express from 'express';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/dbConnect';
import { startApolloServer } from './apollo/apolloServer';
import './worker/cronWorker';

const app = express();

app.use(
  express.json({
    limit: '10mb',
    verify: (req: express.Request, res: express.Response, buf: Buffer) => {
      req.rawBody = buf.toString();
    },
  }),
);
app.use(cookieParser());

app.get('/', (req, res) => {
  res.send('Hello World!');
});

// const PORT = process.env.PORT || 4000;

async function startServer() {
  try {
    await startApolloServer(app);
    // app.listen(PORT, () => {
    //   console.log(`Server started on port ${PORT} at http://localhost:${PORT}`);
    // });
  } catch (error) {
    console.error('Error starting server:', error);
    process.exit(1);
  }
}

connectDB()
  .then(() => {
    console.log('✅ Database connected successfully');
    startServer();
  })
  .catch((error) => {
    console.error('❌ Error connecting to MongoDB:', error.message);
    process.exit(1);
  });
