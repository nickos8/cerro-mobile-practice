import { Router } from 'express';

export function historyRoutes(store) {
  const router = Router();

  const sendOne = (list) => (req, res) => {
    const record = store.data[list].find((r) => r.id === Number(req.params.id));
    if (!record) return res.status(404).json({ message: 'Not found' });
    res.json(record);
  };

  router.get('/booking-trns/:id', sendOne('trns')); // GUESS: fields
  router.get('/mobile/hwbs/:id', sendOne('hwbs')); // GUESS: invented path and fields

  return router;
}
