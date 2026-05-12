"use client";

import type { Project, Task } from "@/app/lib/supabase/db";
import { TaskForm } from "./TaskForm";
import { TaskCard } from "./TaskCard";
import { TaskFormState } from "../(pages)/dashboard/page";


interface ProjectCardProps {
    project: Project;
    tasks: Task[];
    taskForm: TaskFormState;
    editingTask: { projectId: string; task: Task } | null;
    isWorking: boolean;
    onDelete: (projectId: string) => void;
    onTaskFormChange: (projectId: string, field: keyof TaskFormState, value: string | File | null) => void;
    onTaskSave: (projectId: string) => void;
    onTaskEdit: (projectId: string, task: Task) => void;
    onTaskDelete: (projectId: string, taskId: string) => void;
    onCancelEdit: (projectId: string) => void;
}

export function ProjectCard({
    project,
    tasks,
    taskForm,
    editingTask,
    isWorking,
    onDelete,
    onTaskFormChange,
    onTaskSave,
    onTaskEdit,
    onTaskDelete,
    onCancelEdit,
}: ProjectCardProps) {
    const members = project.members.length > 0 ? project.members : [project.created_by_email];
    const isEditing = editingTask?.projectId === project.id;

    return (
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
            {/* Project Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-6">
                <div className="flex-1">
                    <h3 className="text-lg font-bold text-white">{project.name}</h3>
                    {project.description && (
                        <p className="mt-1 text-slate-500 text-sm">{project.description}</p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                        {members.map((m) => (
                            <span key={m} className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-400 text-xs">
                                {m}
                            </span>
                        ))}
                    </div>
                </div>
                <button
                    onClick={() => onDelete(project.id)}
                    disabled={isWorking}
                    className="shrink-0 px-4 py-2 rounded-xl text-xs text-red-400 border border-red-500/20
                               hover:border-red-500/40 hover:bg-red-500/5 transition-all disabled:opacity-50"
                >
                    Delete Project
                </button>
            </div>

            {/* Task Form */}
            <TaskForm
                projectId={project.id}
                members={members}
                taskForm={taskForm}
                isEditing={isEditing}
                isWorking={isWorking}
                onFormChange={onTaskFormChange}
                onSave={onTaskSave}
                onCancel={onCancelEdit}
            />

            {/* Task List */}
            <div className="mt-6">
                <p className="text-xs font-semibold tracking-[0.15em] uppercase text-slate-500 mb-3">
                    Tasks ({tasks.length})
                </p>
                {tasks.length === 0 ? (
                    <p className="text-slate-600 text-sm py-4 text-center">No tasks yet. Add one above.</p>
                ) : (
                    <div className="space-y-2">
                        {tasks.map((task) => (
                            <TaskCard
                                key={task.id}
                                task={task}
                                projectId={project.id}
                                onEdit={onTaskEdit}
                                onDelete={onTaskDelete}
                                isWorking={isWorking}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}