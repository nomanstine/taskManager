import { route } from "@/server/route";
import { deleteComment, editComment } from "@/server/services/comments";
import { commentSchema } from "@/shared/schemas";

export const PATCH = route({ schema: commentSchema }, ({ member, id, body }) => editComment(member, id, body.body));
export const DELETE = route({}, ({ member, id }) => deleteComment(member, id));
