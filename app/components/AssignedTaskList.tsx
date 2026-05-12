"use client";

import type { Project, Task, TaskStatus } from "@/app/lib/supabase/db";

const priorityConfig: Record<string, { label: string; color: string; dot: string }> = {
    "low": { label: "Low", color: "text-slate-400", dot: "bg-slate-400" },
    "medium": { label: "Medium", color: "text-amber-400", dot: "bg-amber-400" },
    "high": { label: "High", color: "text-red-400", dot: "bg-red-400" },
};

interface AssignedTaskListProps {
    assignedTasks: Task[];
    allProjects: Project[];
    isWorking: boolean;
    onUpdateStatus: (taskId: string, projectId: string, newStatus: TaskStatus) => void;
}

export function AssignedTaskList({
    assignedTasks,
    allProjects,
    isWorking,
    onUpdateStatus,
}: AssignedTaskListProps) {
    return (
        <div className="rounded-2xl border border-white/5 bg-white/[0.03] backdrop-blur-sm p-6 md:p-8">
            <div className="mb-6">
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-1">
                    Assigned To You
                </p>
                <h2 className="text-xl font-bold text-white">My tasks</h2>
                <p className="mt-1 text-slate-500 text-sm">Tasks assigned to you across all projects.</p>
            </div>

            {assignedTasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 p-10 text-center">
                    <p className="text-slate-600 text-sm">No tasks assigned to you yet.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {assignedTasks.map((task) => {
                        const project = allProjects.find((p) => p.id === task.project_id);
                        const priority = priorityConfig[task.priority] ?? priorityConfig["medium"];

                        return (
                            <div
                                key={task.id}
                                className="rounded-xl border border-white/5 bg-white/[0.02] p-4 hover:border-white/10 transition-all"
                            >
                                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                    <div className="flex-1 min-w-0">
                                        <h5 className="text-white font-semibold text-sm">{task.title}</h5>
                                        <p className="text-xs text-[#00d4aa] mt-0.5">
                                            {project ? project.name : "Unknown project"}
                                        </p>
                                        {task.description && (
                                            <p className="text-slate-500 text-xs mt-1.5 line-clamp-2">{task.description}</p>
                                        )}

                                        <div className="flex flex-wrap gap-3 mt-2">
                                            <span className={`flex items-center gap-1.5 text-xs ${priority.color}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
                                                {priority.label} priority
                                            </span>
                                            {task.due_date && (
                                                <span className="text-slate-500 text-xs">
                                                    Due {new Date(task.due_date).toLocaleDateString()}
                                                </span>
                                            )}
                                        </div>

                                        {task.attachment_url && (
                                            <a
                                                href={task.attachment_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#a855f7] hover:text-[#b366ff] transition-colors"
                                            >
                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                        d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                                </svg>
                                                {task.attachment_name || "Attachment"}
                                            </a>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        <label className="text-xs text-slate-500">Status</label>
                                        <select
                                            value={task.status}
                                            onChange={(e) =>
                                                onUpdateStatus(task.id, task.project_id, e.target.value as TaskStatus)
                                            }
                                            disabled={isWorking}
                                            className="rounded-lg bg-[#1a1f2e] border border-white/10 px-3 py-1.5 text-white text-xs
                                                       focus:outline-none focus:border-[#00d4aa]/40 transition-all disabled:opacity-50 cursor-pointer"
                                        >
                                            <option value="todo">Todo</option>
                                            <option value="in-progress">In Progress</option>
                                            <option value="done">Done</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}