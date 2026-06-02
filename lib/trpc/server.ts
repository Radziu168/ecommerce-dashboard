import { initTRPC, TRPCError } from "@trpc/server";
import { auth } from "@/auth";
import { prisma } from "../prisma";

export const createContext = async () => {
  const session = await auth();
  return { prisma, session };
};

export type Context = Awaited<ReturnType<typeof createContext>>;

const t = initTRPC.context<Context>().create();

export const router = t.router;

export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  return next({ ctx: { ...ctx, session: ctx.session } });
});
