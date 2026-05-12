"use client";

// import type { Task, TaskPriority, TaskStatus } from "@/app/lib/supabase/db";
import { TaskFormState } from "../(pages)/dashboard/page";


interface TaskFormProps {
    projectId: string;
    members: string[];
    taskForm: TaskFormState;
    isEditing: boolean;
    isWorking: boolean;
    onFormChange: (projectId: string, field: keyof TaskFormState, value: string | File | null) => void;
    onSave: (projectId: string) => void;
    onCancel: (projectId: string) => void;
}

export function TaskForm({
    projectId,
    members,
    taskForm,
    isEditing,
    isWorking,
    onFormChange,
    onSave,
    onCancel,
}: TaskFormProps) {
    return (
        <div className="rounded-xl bg-white/[0.02] border border-white/5 p-5">
            <p className="text-xs font-semibold tracking-[0.15em] uppercase text-slate-500 mb-4">
                {isEditing ? "Edit Task" : "Add Task"}
            </p>

            <div className="grid gap-3 md:grid-cols-2">
                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Title</label>
                    <input
                        type="text"
                        value={taskForm.title}
                        onChange={(e) => onFormChange(projectId, "title", e.target.value)}
                        className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-white text-sm placeholder-slate-600
                                   focus:outline-none focus:border-[#a855f7]/40 transition-all"
                        placeholder="Task title"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Assigned To</label>
                    <select
                        value={taskForm.assignedToEmail}
                        onChange={(e) => onFormChange(projectId, "assignedToEmail", e.target.value)}
                        className="w-full rounded-lg bg-[#1a1f2e] border border-white/10 px-3 py-2.5 text-white text-sm
                                   focus:outline-none focus:border-[#a855f7]/40 transition-all"
                    >
                        {members.map((m) => (
                            <option key={m} value={m}>{m}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Status</label>
                    <select
                        value={taskForm.status}
                        onChange={(e) => onFormChange(projectId, "status", e.target.value)}
                        className="w-full rounded-lg bg-[#1a1f2e] border border-white/10 px-3 py-2.5 text-white text-sm
                                   focus:outline-none focus:border-[#a855f7]/40 transition-all"
                    >
                        <option value="todo">Todo</option>
                        <option value="in-progress">In Progress</option>
                        <option value="done">Done</option>
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Priority</label>
                    <select
                        value={taskForm.priority}
                        onChange={(e) => onFormChange(projectId, "priority", e.target.value)}
                        className="w-full rounded-lg bg-[#1a1f2e] border border-white/10 px-3 py-2.5 text-white text-sm
                                   focus:outline-none focus:border-[#a855f7]/40 transition-all"
                    >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Due Date</label>
                    <input
                        type="date"
                        value={taskForm.dueDate}
                        onChange={(e) => onFormChange(projectId, "dueDate", e.target.value)}
                        className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-white text-sm
                                   focus:outline-none focus:border-[#a855f7]/40 transition-all"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5">Attachment</label>
                    <input
                        type="file"
                        onChange={(e) => onFormChange(projectId, "attachment", e.target.files?.[0] ?? null)}
                        className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-slate-400 text-xs
                                   focus:outline-none file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0
                                   file:bg-white/10 file:text-white file:text-xs file:cursor-pointer"
                    />
                </div>
            </div>

            <div className="mt-3">
                <label className="block text-xs font-medium text-slate-500 mb-1.5">Description</label>
                <textarea
                    value={taskForm.description}
                    onChange={(e) => onFormChange(projectId, "description", e.target.value)}
                    rows={2}
                    className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-white text-sm placeholder-slate-600
                               focus:outline-none focus:border-[#a855f7]/40 transition-all resize-none"
                    placeholder="Optional description"
                />
            </div>

            <div className="mt-4 flex gap-3">
                <button
                    type="button"
                    onClick={() => onSave(projectId)}
                    disabled={isWorking}
                    className="px-5 py-2.5 rounded-lg font-semibold text-sm text-white
                               bg-gradient-to-r from-[#a855f7] to-[#7c3aed]
                               hover:from-[#b366ff] hover:to-[#8b4cf7]
                               disabled:opacity-50 transition-all duration-200 shadow-lg shadow-purple-900/20"
                >
                    {isEditing ? "Save Changes" : "Add Task"}
                </button>
                {isEditing && (
                    <button
                        type="button"
                        onClick={() => onCancel(projectId)}
                        className="px-5 py-2.5 rounded-lg text-sm text-slate-400 border border-white/10
                                   hover:border-white/20 hover:text-white transition-all duration-200"
                    >
                        Cancel
                    </button>
                )}
            </div>
        </div>
    );
}