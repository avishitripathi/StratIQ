import { NextFunction, Request, Response } from 'express';

// APP_URL: comma-separated frontend origins, e.g. https://your-app.vercel.app
const allowedOrigins = new Set(
  (process.env.APP_URL ?? '')
    .split(',')
    .map((value) => value.trim().replace(/\/+$/, ''))
    .filter(Boolean)
);

export function cors(req: Request, res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  const allowed = typeof origin === 'string' && allowedOrigins.has(origin);

  res.vary('Origin');
  if (allowed) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization,Content-Type');
    res.setHeader('Access-Control-Max-Age', '600');
  }

  if (req.method === 'OPTIONS') {
    res.sendStatus(allowed ? 204 : 403);
    return;
  }
  next();
}
