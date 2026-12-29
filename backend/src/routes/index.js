import { Router } from 'express';
import healthRouter from './health.routes.js';
import portfolioRouter from './portfolio.routes.js';
import publicRouter from './public.routes.js';
import authRouter from './auth.routes.js';

const apiRouter = Router();

// Mount individual domain routes
apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/portfolios', portfolioRouter);
apiRouter.use('/public', publicRouter);

export default apiRouter;
