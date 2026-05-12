"use client";

import type { Task } from "@/app/lib/supabase/db";

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
    "todo": { label: "Todo", color: "text-slate-400", bg: "bg-slate-400/10" },
    "in-progress": { label: "In Progress", color: "text-amber-400", bg: "bg-amber-400/10" },
    "done": { label: "Done", color: "text-[#00d4aa]", bg: "bg-[#00d4aa]/10" },
};

const priorityConfig: Record<string, { label: string; color: string; dot: string }> = {
    "low": { label: "Low", color: "text-slate-400", dot: "bg-slate-400" },
    "medium": { label: "Medium", color: "text-amber-400", dot: "bg-amber-400" },
    "high": { label: "High", color: "text-red-400", dot: "bg-red-400" },
};

interface TaskCardProps {
    task: Task;
    projectId: string;
    onEdit: (projectId: string, task: Task) => void;
    onDelete: (projectId: string, taskId: string) => void;
    isWorking: boolean;
}

export function TaskCard({ task, projectId, onEdit, onDelete, isWorking }: TaskCardProps) {
    const status = statusConfig[task.status] ?? statusConfig["todo"];
    const priority = priorityConfig[task.priority] ?? priorityConfig["medium"];

    return (
        <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 hover:border-white/10 transition-all duration-200">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h5 className="text-white font-semibold text-sm truncate">{task.title}</h5>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
                            {status.label}
                        </span>
                    </div>

                    {task.description && (
                        <p className="text-slate-500 text-xs mt-1 line-clamp-2">{task.description}</p>
                    )}

                    <div className="flex flex-wrap gap-3 mt-2 text-xs">
                        <span className={`flex items-center gap-1.5 ${priority.color}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
                            {priority.label}
                        </span>
                        <span className="text-slate-500">→ {task.assigned_to_email}</span>
                        {task.due_date && (
                            <span className="text-slate-500">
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

                <div className="flex gap-2 shrink-0">
                    <button
                        onClick={() => onEdit(projectId, task)}
                        className="px-3 py-1.5 rounded-lg text-xs text-slate-400 border border-white/10
                                   hover:border-white/20 hover:text-white transition-all"
                    >
                        Edit
                    </button>
                    <button
                        onClick={() => onDelete(projectId, task.id)}
                        disabled={isWorking}
                        className="px-3 py-1.5 rounded-lg text-xs text-red-400 border border-red-500/20
                                   hover:border-red-500/40 hover:bg-red-500/5 transition-all disabled:opacity-50"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}