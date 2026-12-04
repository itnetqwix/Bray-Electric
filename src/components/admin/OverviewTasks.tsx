"use client";

import { useRouter } from "next/navigation";
import { createTaskAction, deleteTaskAction, toggleTaskAction } from "@/lib/admin/actions";
import type { TaskItem } from "@/lib/admin/queries";
import { TaskPanel } from "./ui";

export function OverviewTasks({ tasks }: { tasks: TaskItem[] }) {
  const router = useRouter();
  const refreshed = async <T extends { ok: boolean }>(p: Promise<T>) => {
    const res = await p;
    if (res.ok) router.refresh();
    return res;
  };
  return (
    <TaskPanel
      tasks={tasks}
      onCreate={(title, dueAt) => refreshed(createTaskAction({ title, dueAt }))}
      onToggle={(id, done) => refreshed(toggleTaskAction(id, done))}
      onDelete={(id) => refreshed(deleteTaskAction(id))}
    />
  );
}
