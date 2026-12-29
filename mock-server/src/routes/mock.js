import { Router } from 'express';
import { TEST_SETS } from '../../seed/worstCase.js';

// Only for the demo. The real system has nothing like this.
export function mockRoutes(store) {
  const router = Router();

  router.post('/mock/reset', (req, res) => {
    store.reset();
    res.json({ ok: true });
  });

  return router;
}

const NAMES = { demo: 'Demo data', worst: 'Worst case', empty: 'Empty', one: 'One', many: '1,000 rows' };

// http://localhost:3000/mock: choose what the driver's trip screens show. The real data is not touched,
// and a restart goes back to the demo data.
export function testDataPage(store) {
  const router = Router();

  router.get('/', (req, res) => {
    const links = Object.entries(NAMES).map(([id, name]) => {
      const on = id === (store.testSet ?? 'demo');
      return `<a href="/mock/${id}" style="padding:10px 16px;border-radius:8px;color:#222;text-decoration:none;${on ? 'background:#fff;font-weight:bold' : ''}">${name}</a>`;
    });
    res.send(`<!DOCTYPE html><title>Test data</title><body style="font-family:system-ui;padding:40px"><p>Data on the trip screens. Pull down in the app to refresh.</p>
      <div style="display:inline-flex;gap:4px;padding:4px;border-radius:12px;background:#ddd">${links.join('')}</div>`);
  });

  router.get('/:set', (req, res) => {
    store.testSet = Object.hasOwn(TEST_SETS, req.params.set) ? req.params.set : null;
    res.redirect('/mock');
  });

  return router;
}
