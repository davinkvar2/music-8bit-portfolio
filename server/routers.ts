import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { sendContactNotification } from "./email";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,
  
  // Authentication procedures
  auth: router({
    login: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(8),
      }))
      .mutation(async ({ ctx, input }) => {
        try {
          // Verify admin credentials
          const isValid = await db.verifyAdminPassword(input.email, input.password);
          
          if (!isValid) {
            throw new TRPCError({
              code: "UNAUTHORIZED",
              message: "E-mail ou senha incorretos",
            });
          }

          // Get admin info
          const admin = await db.getAdminByEmail(input.email);
          if (!admin) {
            throw new TRPCError({
              code: "UNAUTHORIZED",
              message: "E-mail ou senha incorretos",
            });
          }

          // Update last signed in
          await db.updateAdminLastSignedIn(admin.id);

          // Set session cookie (handled by framework)
          return {
            success: true,
            admin: {
              id: admin.id,
              email: admin.email,
              name: admin.name,
            },
          };
        } catch (error) {
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Erro ao fazer login",
          });
        }
      }),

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
        title: z.string().min(1).max(255),
        description: z.string().max(1000).optional(),
        tags: z.string().optional(),
        audioUrl: z.string().url(),
        audioKey: z.string(),
        coverImageUrl: z.string().url().optional(),
        coverImageKey: z.string().optional(),
        duration: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Você precisa estar autenticado",
          });
        }
        return db.createMusic(input);
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().max(255).optional(),
        description: z.string().max(1000).optional(),
        tags: z.string().optional(),
        audioUrl: z.string().url().optional(),
        audioKey: z.string().optional(),
        coverImageUrl: z.string().url().optional(),
        coverImageKey: z.string().optional(),
        duration: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Você precisa estar autenticado",
          });
        }
        const { id, ...updates } = input;
        return db.updateMusic(id, updates);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Você precisa estar autenticado",
          });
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
        comment: z.string().max(500).optional(),
      }))
      .mutation(async ({ input }) => {
        const music = await db.getMusicById(input.musicId);
        if (!music) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Música não encontrada",
          });
        }

        // Create or update rating
        return db.createRating(input);
      }),
  }),

  // Contact procedures
  contact: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Você precisa estar autenticado",
        });
      }
      return db.getAllContactMessages();
    }),

    send: publicProcedure
      .input(z.object({
        visitorName: z.string().min(1).max(255),
        visitorEmail: z.string().email(),
        subject: z.string().min(1).max(255),
        message: z.string().min(1).max(2000),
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
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Você precisa estar autenticado",
          });
        }
        return db.markContactMessageAsRead(input.id);
      }),
  }),

  // Admin profile procedures
  admin: router({
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Você precisa estar autenticado",
        });
      }
      return ctx.user;
    }),

    updateProfile: protectedProcedure
      .input(z.object({
        name: z.string().max(255).optional(),
        bio: z.string().max(1000).optional(),
        socialTwitter: z.string().url().optional(),
        socialInstagram: z.string().url().optional(),
        socialGithub: z.string().url().optional(),
        socialLinkedin: z.string().url().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Você precisa estar autenticado",
          });
        }
        await db.updateAdminProfile(ctx.user.id, input);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
