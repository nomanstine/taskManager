import type { z } from "zod";
import type { CurrentMember } from "@/shared/types";
import { ApiError } from "./errors";
import { currentMember } from "./session";

type Args<Body> = {
  member: CurrentMember;
  body: Body;
  params: Record<string, string>;
  query: URLSearchParams;
  request: Request;
  /** numeric route parameter */
  id: number;
};

type Options<S> = { schema?: S; public?: boolean };
type Context = { params: Promise<Record<string, string>> };

/** Every API route goes through here: same-origin check, sign-in, validation and errors. */
export function route<S extends z.ZodType>(options: Options<S>, handler: (args: Args<z.infer<S>>) => Promise<unknown>) {
  return async (request: Request, context: Context) => {
    try {
      const origin = request.headers.get("origin");
      if (request.method !== "GET" && origin && new URL(origin).host !== request.headers.get("host")) {
        throw new ApiError(403, "forbidden");
      }

      const member = options.public ? null : await currentMember();
      if (!options.public && !member) throw new ApiError(401, "signedOut");

      let body: unknown;
      if (options.schema) {
        const parsed = options.schema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) throw new ApiError(400, "invalid");
        body = parsed.data;
      }

      // Next.js passes no params to routes without a [segment]
      const params = (await context.params) ?? {};
      const id = Number(params.id ?? 0);
      if (!Number.isSafeInteger(id)) throw new ApiError(404, "notFound");

      const result = await handler({
        member: member!,
        body: body as z.infer<S>,
        params,
        query: new URL(request.url).searchParams,
        request,
        id,
      });
      return Response.json(result ?? { ok: true });
    } catch (error) {
      if (error instanceof ApiError) return Response.json({ code: error.code }, { status: error.status });
      // unique_violation: a name or email that is already taken
      const { code, cause } = error as { code?: string; cause?: { code?: string } };
      if ((cause?.code ?? code) === "23505") return Response.json({ code: "taken" }, { status: 409 });
      console.error(error);
      return Response.json({ code: "unknown" }, { status: 500 });
    }
  };
}
