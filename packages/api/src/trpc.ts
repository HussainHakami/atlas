import { initTRPC, TRPCError } from '@trpc/server';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  locale: string;
  income: number | null;
}

export interface Context {
  user: AuthUser | null;
  token: string | null;
}

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});
