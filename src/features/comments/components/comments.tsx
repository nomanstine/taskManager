"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import { useSession } from "@/features/session/context";
import { formatTime } from "@/lib/format";
import { t } from "@/lib/i18n";
import type { Comment } from "@/shared/types";
import { useAddComment, useDeleteComment, useEditComment } from "../hooks";

// unposted text survives closing the panel
const drafts = new Map<number, string>();

const onSubmitKey = (submit: () => void) => (event: KeyboardEvent) => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) submit();
};

function CommentItem({ comment }: { comment: Comment }) {
  const { member } = useSession();
  const edit = useEditComment();
  const remove = useDeleteComment();
  const [draft, setDraft] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const own = comment.authorId === member.id;

  const save = async () => {
    const body = draft?.trim();
    if (body) await edit.mutateAsync({ id: comment.id, body }).then(() => setDraft(undefined), () => {});
  };

  if (draft !== undefined) {
    return (
      <div className="form">
        <Textarea
          rows={2}
          autoFocus
          data-escape
          aria-label={t("comments.editLabel")}
          value={draft}
          onFocus={(event) => event.target.setSelectionRange(draft.length, draft.length)}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => (event.key === "Escape" ? setDraft(undefined) : onSubmitKey(save)(event))}
        />
        <div className="actions">
          <Button variant="primary" size="sm" onClick={save}>
            {t("actions.save")}
          </Button>
          <Button size="sm" onClick={() => setDraft(undefined)}>
            {t("actions.cancel")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="comment">
      <Avatar name={comment.authorName} photo={comment.authorPhoto} />
      <div className="comment-body">
        <div className="meta">
          <strong className="text-strong">{comment.authorName}</strong>
          <time>{formatTime(comment.createdAt)}</time>
          {comment.editedAt && <span>· {t("comments.edited")}</span>}
        </div>
        <p className="text-body">{comment.body}</p>
      </div>
      {own && (
        <>
          <Button size="icon" title={t("comments.editLabel")} aria-label={t("comments.editLabel")} onClick={() => setDraft(comment.body)}>
            <Pencil />
          </Button>
          <Button size="icon" variant="danger" title={t("comments.delete")} aria-label={t("comments.delete")} onClick={() => setConfirming(true)}>
            <Trash2 />
          </Button>
        </>
      )}
      {confirming && (
        <ConfirmDeleteDialog
          title={t("comments.delete")}
          warning={comment.body}
          word={t("comments.word")}
          onClose={() => setConfirming(false)}
          onConfirm={() => remove.mutateAsync(comment.id)}
        />
      )}
    </div>
  );
}

export function Comments({ taskId, comments }: { taskId: number; comments: Comment[] }) {
  const add = useAddComment(taskId);
  const [body, setBody] = useState(drafts.get(taskId) ?? "");
  const write = (value: string) => {
    drafts.set(taskId, value);
    setBody(value);
  };
  const post = async () => {
    if (body.trim() && !add.isPending) await add.mutateAsync(body).then(() => write(""), () => {});
  };

  return (
    <>
      <h3 className="text-heading">{t("comments.heading")}</h3>
      {comments.map((comment) => (
        <CommentItem key={comment.id} comment={comment} />
      ))}
      {!comments.length && <p className="text-caption">{t("comments.empty")}</p>}
      <div className="form">
        <Textarea
          rows={2}
          placeholder={t("comments.placeholder")}
          aria-label={t("comments.placeholder")}
          value={body}
          onChange={(event) => write(event.target.value)}
          onKeyDown={onSubmitKey(post)}
        />
        <div className="actions">
          <Button variant="primary" onClick={post} disabled={add.isPending}>
            {t("comments.post")}
          </Button>
        </div>
      </div>
    </>
  );
}
