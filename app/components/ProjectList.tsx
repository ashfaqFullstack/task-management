"use client";

import type { Project, Task } from "@/app/lib/supabase/db";
import { ProjectCard } from "./ProjectCard";
import { TaskFormState } from "../(pages)/dashboard/page";

interface ProjectListProps {
    projects: Project[];
    tasksByProject: Record<string, Task[]>;
    taskForms: Record<string, TaskFormState>;
    editingTask: { projectId: string; task: Task } | null;
    isWorking: boolean;
    statusFilter: string;
    priorityFilter: string;
    onStatusFilterChange: (val: string) => void;
    onPriorityFilterChange: (val: string) => void;
    getTaskForm: (projectId: string) => TaskFormState;
    filterTaskList: (tasks: Task[]) => Task[];
    onDeleteProject: (projectId: string) => void;
    onTaskFormChange: (projectId: string, field: keyof TaskFormState, value: string | File | null) => void;
    onTaskSave: (projectId: string) => void;
    onTaskEdit: (projectId: string, task: Task) => void;
    onTaskDelete: (projectId: string, taskId: string) => void;
    onCancelTaskEdit: (projectId: string) => void;
}

export function ProjectList({
    projects,
    tasksByProject,
    editingTask,
    isWorking,
    statusFilter,
    priorityFilter,
    onStatusFilterChange,
    onPriorityFilterChange,
    getTaskForm,
    filterTaskList,
    onDeleteProject,
    onTaskFormChange,
    onTaskSave,
    onTaskEdit,
    onTaskDelete,
    onCancelTaskEdit,
}: ProjectListProps) {
    const selectClass = `rounded-xl bg-[#1a1f2e] border border-white/10 px-4 py-2 text-slate-300 text-sm
                         focus:outline-none focus:border-[#a855f7]/40 transition-all cursor-pointer`;

    return (
        <div className="rounded-2xl border border-white/5 bg-white/[0.03] backdrop-blur-sm p-6 md:p-8">
            {/* Section Header */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-6">
                <div>
                    <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-500 mb-1">
                        Projects
                    </p>
                    <h2 className="text-xl font-bold text-white">Your projects</h2>
                </div>

                <div className="flex flex-wrap gap-3">
                    <select
                        value={statusFilter}
                        onChange={(e) => onStatusFilterChange(e.target.value)}
                        className={selectClass}
                    >
                        <option value="">All statuses</option>
                        <option value="todo">Todo</option>
                        <option value="in-progress">In Progress</option>
                        <option value="done">Done</option>
                    </select>
                    <select
                        value={priorityFilter}
                        onChange={(e) => onPriorityFilterChange(e.target.value)}
                        className={selectClass}
                    >
                        <option value="">All priorities</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>
            </div>

            {/* Projects */}
            {projects.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 p-10 text-center">
                    <p className="text-slate-600 text-sm">No projects yet. Create one above to get started.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {projects.map((project) => (
                        <ProjectCard
                            key={project.id}
                            project={project}
                            tasks={filterTaskList(tasksByProject[project.id] ?? [])}
                            taskForm={getTaskForm(project.id)}
                            editingTask={editingTask}
                            isWorking={isWorking}
                            onDelete={onDeleteProject}
                            onTaskFormChange={onTaskFormChange}
                            onTaskSave={onTaskSave}
                            onTaskEdit={onTaskEdit}
                            onTaskDelete={onTaskDelete}
                            onCancelEdit={onCancelTaskEdit}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}