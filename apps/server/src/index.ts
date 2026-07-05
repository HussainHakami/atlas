import { createExpressMiddleware } from '@trpc/server/adapters/express';
import { appRouter } from '@atlas/api';
import { getUserByToken } from '@atlas/store';
import cors from 'cors';
import express from 'express';

const app = express();
const port = Number(process.env.PORT ?? 3001);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'atlas-api' });
});

app.use(
  '/trpc',
  createExpressMiddleware({
    router: appRouter,
    createContext: async ({ req }) => {
      const auth = req.headers.authorization;
      const token = auth?.startsWith('Bearer ') ? auth.slice(7) : null;
      const user = token ? await getUserByToken(token) : null;
      return { user, token };
    },
  }),
);

app.listen(port, '0.0.0.0', () => {
  console.log(`Atlas API running on http://0.0.0.0:${port}`);
  console.log(`tRPC endpoint: http://0.0.0.0:${port}/trpc`);
});
