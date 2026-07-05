import { z } from 'zod';
import { buildHomeDashboard } from '@atlas/dashboard';
import {
  answerAssistantQuestion,
  ASSISTANT_QUESTIONS,
} from '@atlas/intelligence-engine';
import { calculateWealthState } from '@atlas/wealth-engine';
import {
  createAsset,
  createGoal,
  createLiability,
  deleteAsset,
  exportUserData,
  getUserData,
  loginUser,
  logoutUser,
  registerUser,
} from '@atlas/store';
import { protectedProcedure, publicProcedure, router } from './trpc.js';

const assetTypeSchema = z.enum([
  'cash', 'bank', 'stocks_sa', 'stocks_global', 'funds',
  'crypto', 'gold', 'real_estate', 'business', 'retirement',
]);

const liabilityTypeSchema = z.enum([
  'credit_card', 'personal_loan', 'mortgage', 'car_finance', 'other',
]);

const goalTypeSchema = z.enum([
  'emergency_fund', 'retirement', 'home', 'education', 'custom',
]);

export const appRouter = router({
  auth: router({
    register: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(6),
        name: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        const user = await registerUser(input.email, input.password, input.name);
        const session = await loginUser(input.email, input.password);
        return {
          user: { id: user.id, email: user.email, name: user.name, locale: user.locale },
          token: session.token,
        };
      }),

    login: publicProcedure
      .input(z.object({ email: z.string().email(), password: z.string() }))
      .mutation(async ({ input }) => {
        const session = await loginUser(input.email, input.password);
        return {
          user: {
            id: session.user.id,
            email: session.user.email,
            name: session.user.name,
            locale: session.user.locale,
          },
          token: session.token,
        };
      }),

    logout: protectedProcedure.mutation(async ({ ctx }) => {
      if (ctx.token) await logoutUser(ctx.token);
      return { success: true };
    }),

    me: protectedProcedure.query(async ({ ctx }) => ({
      id: ctx.user.id,
      email: ctx.user.email,
      name: ctx.user.name,
      locale: ctx.user.locale,
    })),
  }),

  home: router({
    getDashboard: protectedProcedure.query(async ({ ctx }) => {
      const data = await getUserData(ctx.user.id);
      return buildHomeDashboard(data.user.name, {
        assets: data.assets,
        liabilities: data.liabilities,
        goals: data.goals,
        snapshots: data.snapshots,
        monthlyIncome: data.user.income ?? undefined,
      }, data.user.locale as 'ar' | 'en');
    }),
  }),

  assets: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const data = await getUserData(ctx.user.id);
      return data.assets;
    }),

    create: protectedProcedure
      .input(z.object({
        type: assetTypeSchema,
        name: z.string().min(1),
        value: z.number().positive(),
        currency: z.enum(['SAR', 'USD', 'EUR', 'AED']).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return createAsset(ctx.user.id, input);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
        await deleteAsset(ctx.user.id, input.id);
        return { success: true };
      }),
  }),

  liabilities: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const data = await getUserData(ctx.user.id);
      return data.liabilities;
    }),

    create: protectedProcedure
      .input(z.object({
        type: liabilityTypeSchema,
        name: z.string().min(1),
        outstandingBalance: z.number().positive(),
        monthlyPayment: z.number().optional(),
        currency: z.enum(['SAR', 'USD', 'EUR', 'AED']).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return createLiability(ctx.user.id, input);
      }),
  }),

  goals: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const data = await getUserData(ctx.user.id);
      return data.goals;
    }),

    create: protectedProcedure
      .input(z.object({
        type: goalTypeSchema,
        name: z.string().min(1),
        targetAmount: z.number().positive(),
        monthlyContribution: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return createGoal(ctx.user.id, input);
      }),
  }),

  timeline: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const data = await getUserData(ctx.user.id);
      return data.milestones;
    }),
  }),

  assistant: router({
    getQuestions: protectedProcedure.query(() => ASSISTANT_QUESTIONS),

    ask: protectedProcedure
      .input(z.object({ questionId: z.string() }))
      .query(async ({ ctx, input }) => {
        const data = await getUserData(ctx.user.id);
        const state = calculateWealthState({
          assets: data.assets,
          liabilities: data.liabilities,
          goals: data.goals,
          snapshots: data.snapshots,
        });
        const answer = answerAssistantQuestion(input.questionId, state);
        if (!answer) throw new Error('UNKNOWN_QUESTION');
        return answer;
      }),
  }),

  trust: router({
    exportData: protectedProcedure.query(async ({ ctx }) => {
      return exportUserData(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
