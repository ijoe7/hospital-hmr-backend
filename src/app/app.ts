import { httpStatus } from '../helpers/httpStatus.utils';
import express, { Request, Response } from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import morganBody from 'morgan-body';
import mongoose from 'mongoose';
import config from '../config/config';
import apiRoutes from '../routes';
import { notFound, errorHandler } from '../middlewares/errorHandler';

const app = express();

// Middleware setup
app.use(
  cors({
    origin: config.clientUrl,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Logging setup
morganBody(app, { immediateReqLog: true });

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.status(httpStatus.ok).json({
    status: 'ok',
    db: mongoose.connection.readyState // 1 = connected
  });
});

// Routes
app.use('/api', apiRoutes);

app.get('/', (req: Request, res: Response) => {
  res.status(httpStatus.ok).json({
    name: 'Hospital EMR Backend',
    status: 'Running',
    description: 'Backend API for Hospital EMR'
  });
});

// 404 + central error handling (must be last)
app.use(notFound);
app.use(errorHandler);

export default app;
