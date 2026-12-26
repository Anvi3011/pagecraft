import { Router } from 'express';
import healthRouter from './health.routes.js';
import authRouter from './auth.routes.js';
import portfolioRouter from './portfolio.routes.js';
import publicRouter from './public.routes.js';
import uploadRouter from './upload.routes.js';

const apiRouter = Router();

// Mount individual domain routes
apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/portfolios', portfolioRouter);
apiRouter.use('/public', publicRouter);
apiRouter.use('/uploads', uploadRouter);

export default apiRouter;

