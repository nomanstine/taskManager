"use client";

import { useState } from "react";
import { t } from "@/lib/i18n";
import { STATUSES } from "@/shared/constants";
import type { Status, Task } from "@/shared/types";
import { useUpdateTask } from "../hooks";
import { Assignees, CommentCount, DueDate, PriorityPill } from "./task-meta";

type Props = { tasks: Task[]; showProject: boolean; onOpen: (id: number) => void };

export function BoardView({ tasks, showProject, onOpen }: Props) {
  const update = useUpdateTask();
  const [dragged, setDragged] = useState<number>();
  const [over, setOver] = useState<Status>();

  const drop = (status: Status) => {
    const task = tasks.find((item) => item.id === dragged);
    if (task && task.status !== status) update.mutate({ id: task.id, patch: { status } });
    setDragged(undefined);
    setOver(undefined);
  };

  return (
    <div className="board">
      {STATUSES.map((status) => {
        const column = tasks.filter((task) => task.status === status);
        return (
          <section
            key={status}
            className="column"
            data-over={over === status}
            onDragOver={(event) => {
              if (dragged === undefined) return;
              event.preventDefault();
              setOver(status);
            }}
            onDrop={(event) => {
              event.preventDefault();
              drop(status);
            }}
          >
            <h2 className="text-heading">
              {t(`status.${status}`)} · {column.length}
            </h2>
            {column.map((task) => (
              <button
                key={task.id}
                type="button"
                className="card"
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData("text/plain", String(task.id));
                  setDragged(task.id);
                }}
                onDragEnd={() => {
                  setDragged(undefined);
                  setOver(undefined);
                }}
                onClick={() => onOpen(task.id)}
              >
                <span className="text-body">{task.title}</span>
                {showProject && (
                  <span className="meta">
                    <span className="tag">{task.projectName}</span>
                  </span>
                )}
                <span className="meta">
                  <PriorityPill priority={task.priority} />
                  <DueDate task={task} />
                  <CommentCount count={task.commentCount} />
                </span>
                <Assignees people={task.assignees} />
              </button>
            ))}
          </section>
        );
      })}
    </div>
  );
}
