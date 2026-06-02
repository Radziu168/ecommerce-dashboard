import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "./server";

export const productRouter = router({
  list: publicProcedure
    .input(
      z
        .object({
          categoryId: z.number().optional(),
          take: z.number().min(1).max(100).default(20),
          skip: z.number().default(0),
        })
        .optional(),
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.product.findMany({
        where: input?.categoryId ? { categoryId: input.categoryId } : undefined,
        include: { category: true },
        take: input?.take ?? 20,
        skip: input?.skip ?? 0,
        orderBy: { createdAt: "desc" },
      });
    }),

  byId: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(({ ctx, input }) => {
      return ctx.prisma.product.findUniqueOrThrow({
        where: { id: input.id },
        include: { category: true },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        sku: z.string().min(1),
        price: z.number().positive(),
        stock: z.number().int().min(0).default(0),
        description: z.string().optional(),
        categoryId: z.number(),
      }),
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.product.create({ data: input });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        price: z.number().positive().optional(),
        stock: z.number().int().min(0).optional(),
        description: z.string().optional(),
      }),
    )
    .mutation(({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.prisma.product.update({
        where: { id },
        data,
      });
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(({ ctx, input }) => {
      return ctx.prisma.product.delete({
        where: { id: input.id },
      });
    }),
});

export const priceRouter = router({
  competitorHistory: publicProcedure
    .input(
      z
        .object({
          days: z.number().default(14),
          limit: z.number().default(50),
        })
        .optional(),
    )
    .query(({ ctx }) => {
      return ctx.prisma.priceHistory.findMany({
        include: { product: true },
        orderBy: { scrapedAt: "desc" },
        take: 50,
      });
    }),

  recommendations: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.priceRecommendation.findMany({
      where: { status: "pending" },
      orderBy: { createdAt: "desc" },
    });
  }),

  updateRecommendationStatus: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["approved", "dismissed"]),
      }),
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.priceRecommendation.update({
        where: { id: input.id },
        data: { status: input.status },
      });
    }),
});

export const appRouter = router({
  product: productRouter,
  price: priceRouter,
});

export type AppRouter = typeof appRouter;
