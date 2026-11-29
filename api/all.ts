import type { IncomingMessage, ServerResponse } from 'node:http';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('content-type', 'application/json');
  res.end(
    JSON.stringify({
      url: req.url,
      method: req.method,
      headers: {
        'x-matched-path': req.headers['x-matched-path'],
        'x-now-route-matches': req.headers['x-now-route-matches'],
        'x-vercel-rewrite': req.headers['x-vercel-rewrite'],
        'x-vercel-original-path': req.headers['x-vercel-original-path'],
      },
    })
  );
}
