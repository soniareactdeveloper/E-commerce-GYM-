import express from 'express';
import apiRouter from './api.js'; // note the .js extension in ESM
const router = express.Router();

router.use('/api/v1', apiRouter);

router.use((req, res) => {
  res.status(404).send('page is not found');
});

export default router;
