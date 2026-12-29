import express from 'express';
import { requireRole, requireUser } from './auth.js';
import { authRoutes } from './routes/auth.js';
import { deliveryRoutes } from './routes/delivery.js';
import { historyRoutes } from './routes/history.js';
import { incidentRoutes } from './routes/incidents.js';
import { mockRoutes, testDataPage } from './routes/mock.js';
import { pickupRoutes } from './routes/pickup.js';
import { tripRoutes } from './routes/trips.js';
import { vehicleCheckRoutes } from './routes/vehicleChecks.js';
import { createStore } from './store.js';

export function createApp({ dataFile }) {
  const app = express();
  const store = createStore({ dataFile });

  app.use(express.json({ limit: '10mb' })); // photos travel as text
  app.use('/api', authRoutes(store));
  app.use('/mock', testDataPage(store));

  // Everything below needs a signed-in user.
  app.use('/api', requireUser(store), historyRoutes(store), mockRoutes(store));

  // Everything below is only for drivers.
  app.use(
    '/api',
    requireRole('driver'),
    vehicleCheckRoutes(store),
    tripRoutes(store),
    pickupRoutes(store),
    deliveryRoutes(store),
    incidentRoutes(store)
  );

  app.use((req, res) => res.status(404).json({ message: 'Not found' }));
  app.use((error, req, res, next) => {
    const status = error.status ?? 500;
    if (status === 500) console.error(error);
    res.status(status).json({ message: status === 500 ? 'Server error' : error.message });
  });

  return app;
}
