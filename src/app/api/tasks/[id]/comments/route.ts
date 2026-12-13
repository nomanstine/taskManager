import { route } from "@/server/route";
import { addComment } from "@/server/services/comments";
import { commentSchema } from "@/shared/schemas";

export const POST = route({ schema: commentSchema }, ({ member, id, body }) => addComment(member, id, body.body));
