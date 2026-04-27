import { Router } from 'express';
  import healthRouter from './health.js';
  import authRouter from './auth.js';
  import vendorsRouter from './vendors.js';
  import servicesRouter from './services.js';
  import productsRouter from './products.js';
  import cartRouter from './cart.js';
  import ordersRouter from './orders.js';
  import categoriesRouter from './categories.js';
  import adminRouter from './admin.js';

  const router = Router();

  router.use(healthRouter);
  router.use(authRouter);
  router.use(vendorsRouter);
  router.use(servicesRouter);
  router.use(productsRouter);
  router.use(cartRouter);
  router.use(ordersRouter);
  router.use(categoriesRouter);
  router.use(adminRouter);

  export default router;
  