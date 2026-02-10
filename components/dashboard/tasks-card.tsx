"use client"

import { useGoogleTasks } from "@/hooks/use-google-data"
import { format, parseISO } from "date-fns"
import { CheckSquare, Circle, Loader2 } from "lucide-react"
import type { GoogleTask } from "@/lib/types"

export function TasksCard() {
  const { data: tasks, isLoading, error } = useGoogleTasks()
  const showLoading = isLoading && !tasks

  if (error?.message === "UNAUTHENTICATED") return null

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-nest-card p-5 backdrop-blur-xl">
      <div className="flex items-center gap-2">
        <CheckSquare className="h-5 w-5 text-nest-accent-secondary" />
        <h2 className="text-sm font-medium uppercase tracking-wider text-nest-text-secondary">
          Tasks
        </h2>
      </div>

      {showLoading ? (
        <div className="flex items-center justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-nest-text-muted" />
        </div>
      ) : !tasks || tasks.length === 0 ? (
        <p className="py-4 text-center text-sm text-nest-text-muted">
          No pending tasks
        </p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {tasks.slice(0, 8).map((task: GoogleTask & { listTitle: string }) => (
            <div
              key={task.id}
              className="flex items-start gap-3 rounded-xl bg-nest-card-inner px-3 py-2.5"
            >
              <Circle className="mt-0.5 h-4 w-4 flex-shrink-0 text-nest-accent-secondary" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-nest-text-primary">
                  {task.title}
                </span>
                <div className="flex items-center gap-2">
                  {task.due && (
                    <span className="text-xs text-nest-text-muted">
                      Due {format(parseISO(task.due), "MMM d")}
                    </span>
                  )}
                  <span className="text-xs text-nest-text-muted">
                    {task.listTitle}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
