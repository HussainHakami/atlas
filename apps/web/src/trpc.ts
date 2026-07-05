import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '@atlas/api';

export const trpc = createTRPCReact<AppRouter>();
