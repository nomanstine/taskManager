"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, NativeSelect, Textarea } from "@/components/ui/form";
import { useMembers } from "@/features/members/hooks";
import { useActiveProjects } from "@/features/projects/hooks";
import { useFilters } from "@/hooks/use-filters";
import { t } from "@/lib/i18n";
import { PRIORITIES } from "@/shared/constants";
import { taskCreateSchema } from "@/shared/schemas";
import { useCreateTask } from "../hooks";

export function NewTaskDialog({ onClose }: { onClose: () => void }) {
  const { filters } = useFilters();
  const projects = useActiveProjects();
  const { data: members = [] } = useMembers();
  const create = useCreateTask();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const input = taskCreateSchema.safeParse({
      ...form,
      projectId: Number(form.projectId),
      assigneeId: Number(form.assigneeId) || null,
      dueDate: form.dueDate || null,
    });
    if (input.success) await create.mutateAsync(input.data).then(onClose, () => {});
  };

  return (
    <Dialog title={t("actions.newTask")} onClose={onClose}>
      {projects.isPending ? (
        <p className="text-caption">{t("common.loading")}</p>
      ) : !projects.data?.length ? (
        <p className="text-body">{t("projects.createFirst")}</p>
      ) : (
        <form className="form" onSubmit={submit}>
          <Field label={t("fields.title")}>
            <Input name="title" required maxLength={200} autoFocus />
          </Field>
          <Field label={t("fields.description")}>
            <Textarea name="description" rows={3} maxLength={5000} />
          </Field>
          <Field label={t("fields.projectId")}>
            <NativeSelect
              name="projectId"
              defaultValue={(projects.data.find((p) => p.id === filters.project) ?? projects.data[0]).id}
              options={projects.data.map((p) => ({ value: p.id, label: p.name }))}
            />
          </Field>
          <Field label={t("fields.assigneeId")}>
            <NativeSelect
              name="assigneeId"
              options={[{ value: "", label: t("common.unassigned") }, ...members.map((m) => ({ value: m.id, label: m.name }))]}
            />
          </Field>
          <Field label={t("fields.priority")}>
            <NativeSelect
              name="priority"
              defaultValue="medium"
              options={PRIORITIES.map((p) => ({ value: p, label: t(`priority.${p}`) }))}
            />
          </Field>
          <Field label={t("fields.dueDate")}>
            <Input type="date" name="dueDate" />
          </Field>
          <div className="actions">
            <Button type="submit" variant="primary" disabled={create.isPending}>
              {t("actions.createTask")}
            </Button>
            <Button onClick={onClose}>{t("actions.cancel")}</Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
