import express from 'express';
import http from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import { apiRouter } from './server/routes/apiRouter.js';
import { db } from './server/db/memoryDb.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Request logging middleware
  app.use((req, _res, next) => {
    if (req.path.startsWith('/api')) {
      console.log(`[API] ${req.method} ${req.path}`);
    }
    next();
  });

  // Mount REST API routes
  app.use('/api', apiRouter);

  const server = http.createServer(app);

  // WebSocket Server for real-time live telematics and alerts
  const wss = new WebSocketServer({ server, path: '/ws/telematics' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('[WebSocket] Client connected to live telematics stream');

    // Send initial snapshot
    ws.send(JSON.stringify({
      type: 'INIT_SNAPSHOT',
      data: {
        vehicles: db.getVehicles(),
        alerts: db.getAlerts(),
        disasterMode: db.getDisasterState()
      }
    }));

    ws.on('message', (message: string) => {
      try {
        const parsed = JSON.parse(message.toString());
        if (parsed.type === 'PING') {
          ws.send(JSON.stringify({ type: 'PONG', timestamp: Date.now() }));
        }
      } catch (err) {
        console.error('[WebSocket] Invalid message format:', err);
      }
    });

    ws.on('close', () => {
      console.log('[WebSocket] Client disconnected');
    });
  });

  // Periodic real-time GPS telemetry broadcast to connected clients
  setInterval(() => {
    if (wss.clients.size > 0) {
      const payload = JSON.stringify({
        type: 'VEHICLE_PINGS',
        timestamp: new Date().toISOString(),
        vehicles: db.getVehicles()
      });

      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(payload);
        }
      });
    }
  }, 4000);

  // Vite development middleware or static production serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`  NER Smart Logistics Intelligence Platform Active  `);
    console.log(`  Server running on http://0.0.0.0:${PORT}          `);
    console.log(`  REST APIs: http://0.0.0.0:${PORT}/api             `);
    console.log(`  WebSocket: ws://0.0.0.0:${PORT}/ws/telematics     `);
    console.log(`====================================================`);
  });
}

startServer().catch((err) => {
  console.error('Fatal Server Startup Error:', err);
  process.exit(1);
});
