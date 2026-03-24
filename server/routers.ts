import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { sendContactNotification, sendRatingNotification } from "./email";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Music procedures
  music: router({
    list: publicProcedure.query(async () => {
      return db.getAllMusics();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getMusicById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        tags: z.string().optional(),
        audioUrl: z.string().url(),
        audioKey: z.string(),
        coverImageUrl: z.string().url().optional(),
        coverImageKey: z.string().optional(),
        duration: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized");
        }
        return db.createMusic(input);
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        tags: z.string().optional(),
        audioUrl: z.string().url().optional(),
        audioKey: z.string().optional(),
        coverImageUrl: z.string().url().optional(),
        coverImageKey: z.string().optional(),
        duration: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized");
        }
        const { id, ...updates } = input;
        return db.updateMusic(id, updates);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized");
        }
        return db.deleteMusic(input.id);
      }),
  }),

  // Rating procedures
  rating: router({
    getAll: publicProcedure.query(async () => {
      const musics = await db.getAllMusics();
      const allRatings: any[] = [];
      for (const music of musics) {
        const ratings = await db.getRatingsByMusicId(music.id);
        allRatings.push(...ratings);
      }
      return allRatings;
    }),

    getByMusicId: publicProcedure
      .input(z.object({ musicId: z.number() }))
      .query(async ({ input }) => {
        return db.getRatingsByMusicId(input.musicId);
      }),

    getAverage: publicProcedure
      .input(z.object({ musicId: z.number() }))
      .query(async ({ input }) => {
        return db.getAverageRating(input.musicId);
      }),

    create: publicProcedure
      .input(z.object({
        musicId: z.number(),
        visitorEmail: z.string().email(),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const music = await db.getMusicById(input.musicId);
        const existing = await db.getRatingByMusicAndEmail(input.musicId, input.visitorEmail);
        
        let result;
        if (existing) {
          result = await db.updateRating(existing.id, { rating: input.rating, comment: input.comment });
        } else {
          result = await db.createRating(input);
        }
        
        if (music) {
          await sendRatingNotification(music.title, input.rating, input.comment);
        }
        
        return result;
      }),
  }),

  // Contact procedures
  contact: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized");
      }
      return db.getAllContactMessages();
    }),

    send: publicProcedure
      .input(z.object({
        visitorName: z.string().min(1),
        visitorEmail: z.string().email(),
        subject: z.string().min(1),
        message: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        const result = await db.createContactMessage(input);
        await sendContactNotification(
          input.visitorName,
          input.visitorEmail,
          input.subject,
          input.message
        );
        return result;
      }),

    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized");
        }
        return db.markContactMessageAsRead(input.id);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized");
        }
        return db.deleteContactMessage(input.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
