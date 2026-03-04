import express from 'express';
import dotenv from 'dotenv';
import starknetRoutes from './routes/starknet.js';
import priceRoutes from './routes/prices.js';
import vesuRoutes from './routes/vesu.js';

dotenv.config();

const app = express();
app.use(express.json());

app.use('/api', starknetRoutes);
app.use('/api', priceRoutes);
app.use('/api', vesuRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
