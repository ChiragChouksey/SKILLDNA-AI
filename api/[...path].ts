import { createApp } from '../server/app.js';

const app = createApp();

// Temporary debug: expose what the function sees for /api/* requests
app.use('/api/__debug', (req, res) => {
  res.json({
    url: req.url,
    originalUrl: req.originalUrl,
    headers: {
      'x-matched-path': req.headers['x-matched-path'],
      'x-now-route-matches': req.headers['x-now-route-matches'],
      'x-vercel-rewrite': req.headers['x-vercel-rewrite'],
    },
  });
});

export default app;
