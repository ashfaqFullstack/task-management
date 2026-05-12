"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { logout, subscribeAuthState } from "@/app/lib/supabase/auth";
import {
    createProject,
    createTask,
    deleteProject,
    deleteTask,
    fetchProjectsForUser,
    fetchProjectsByMembership,
    fetchTasksForProject,
    fetchTasksAssignedToUser,
    type Project,
    type Task,
    type TaskPriority,
    type TaskStatus,
    updateTask,
} from "@/app/lib/supabase/db";
import type { User } from "@supabase/supabase-js";
import { DashboardHeader } from "@/app/components/DashboardHeader";
import { CreateProjectForm } from "@/app/components/CreateProjectForm";
import { ProjectList } from "@/app/components/ProjectList";
import { AssignedTaskList } from "@/app/components/AssignedTaskList";


export type TaskFormState = {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string;
    assignedToEmail: string;
    attachment: File | null;
};

export const defaultTaskForm = (email: string): TaskFormState => ({
    title: "",
    description: "",
    status: "todo",
    priority: "medium",
    dueDate: "",
    assignedToEmail: email,
    attachment: null,
});

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [projects, setProjects] = useState<Project[]>([]);
    const [memberProjects, setMemberProjects] = useState<Project[]>([]);
    const [assignedTasks, setAssignedTasks] = useState<Task[]>([]);
    const [tasksByProject, setTasksByProject] = useState<Record<string, Task[]>>({});
    const [statusFilter, setStatusFilter] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("");
    const [projectName, setProjectName] = useState("");
    const [projectDescription, setProjectDescription] = useState("");
    const [projectMembers, setProjectMembers] = useState("");
    const [taskForms, setTaskForms] = useState<Record<string, TaskFormState>>({});
    const [editingTask, setEditingTask] = useState<{ projectId: string; task: Task } | null>(null);
    const [isWorking, setIsWorking] = useState(false);

    useEffect(() => {
        const subscription = subscribeAuthState((currentUser) => {
            setUser(currentUser);
            setLoading(false);
            if (!currentUser) {
                router.push("/login");
                return;
            }
            loadProjects(currentUser.id, currentUser.email ?? "");
        });
        return () => subscription.unsubscribe();
    }, [router]);

    const loadProjects = async (uid: string, email: string) => {
        setIsWorking(true);
        try {
            const projectList = await fetchProjectsForUser(uid);
            setProjects(projectList);

            const tasksMap: Record<string, Task[]> = {};
            await Promise.all(
                projectList.map(async (project) => {
                    tasksMap[project.id] = await fetchTasksForProject(project.id);
                })
            );
            setTasksByProject(tasksMap);

            const memberProjectList = await fetchProjectsByMembership(email);
            setMemberProjects(memberProjectList);

            const assignedTaskList = await fetchTasksAssignedToUser(email);
            setAssignedTasks(assignedTaskList);
        } catch (err) {
            console.error(err);
            setError("Unable to load projects. Please refresh.");
        } finally {
            setIsWorking(false);
        }
    };

    const getTaskForm = (projectId: string) =>
        taskForms[projectId] ?? defaultTaskForm(user?.email ?? "");

    const handleProjectSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setError(null);
        setIsWorking(true);
        try {
            const members = Array.from(
                new Set([
                    user.email ?? "",
                    ...projectMembers.split(",").map((m) => m.trim()).filter(Boolean),
                ])
            );
            await createProject({
                name: projectName,
                description: projectDescription,
                createdByUid: user.id,
                createdByEmail: user.email ?? "",
                members,
            });
            setProjectName("");
            setProjectDescription("");
            setProjectMembers("");
            await loadProjects(user.id, user.email ?? "");
        } catch (err) {
            console.error(err);
            setError("Failed to create project. Please try again.");
        } finally {
            setIsWorking(false);
        }
    };

    const handleDeleteProject = async (projectId: string) => {
        if (!user) return;
        setError(null);
        setIsWorking(true);
        try {
            await deleteProject(projectId);
            await loadProjects(user.id, user.email ?? "");
        } catch (err) {
            console.error(err);
            setError("Failed to delete project.");
        } finally {
            setIsWorking(false);
        }
    };

    const handleTaskFormChange = (
        projectId: string,
        field: keyof TaskFormState,
        value: string | File | null
    ) => {
        setTaskForms((prev) => ({
            ...prev,
            [projectId]: { ...getTaskForm(projectId), [field]: value },
        }));
    };

    const handleTaskSave = async (projectId: string) => {
        if (!user) return;
        const form = getTaskForm(projectId);
        if (!form.title.trim()) {
            setError("Task title is required.");
            return;
        }
        setError(null);
        setIsWorking(true);
        try {
            if (editingTask && editingTask.projectId === projectId) {
                await updateTask(editingTask.task.id, projectId, {
                    title: form.title,
                    description: form.description,
                    status: form.status,
                    priority: form.priority,
                    dueDate: form.dueDate || null,
                    assignedToEmail: form.assignedToEmail,
                    file: form.attachment,
                });
                setEditingTask(null);
            } else {
                await createTask({
                    projectId,
                    title: form.title,
                    description: form.description,
                    status: form.status,
                    priority: form.priority,
                    dueDate: form.dueDate || null,
                    assignedToEmail: form.assignedToEmail,
                    file: form.attachment,
                });
            }
            await loadProjects(user.id, user.email ?? "");
            setTaskForms((prev) => ({
                ...prev,
                [projectId]: defaultTaskForm(user.email ?? ""),
            }));
        } catch (err) {
            console.error(err);
            setError("Failed to save task. Please try again.");
        } finally {
            setIsWorking(false);
        }
    };

    const handleTaskEdit = (projectId: string, task: Task) => {
        setEditingTask({ projectId, task });
        setTaskForms((prev) => ({
            ...prev,
            [projectId]: {
                title: task.title,
                description: task.description,
                status: task.status,
                priority: task.priority,
                dueDate: task.due_date ? new Date(task.due_date).toISOString().slice(0, 10) : "",
                assignedToEmail: task.assigned_to_email,
                attachment: null,
            },
        }));
    };

    const handleCancelTaskEdit = (projectId: string) => {
        setEditingTask(null);
        setTaskForms((prev) => ({
            ...prev,
            [projectId]: defaultTaskForm(user?.email ?? ""),
        }));
    };

    const handleDeleteTask = async (projectId: string, taskId: string) => {
        if (!user) return;
        setError(null);
        setIsWorking(true);
        try {
            await deleteTask(taskId);
            await loadProjects(user.id, user.email ?? "");
        } catch (err) {
            console.error(err);
            setError("Failed to delete task.");
        } finally {
            setIsWorking(false);
        }
    };

    const handleUpdateAssignedTaskStatus = async (
        taskId: string,
        projectId: string,
        newStatus: TaskStatus
    ) => {
        if (!user) return;
        setError(null);
        setIsWorking(true);
        try {
            await updateTask(taskId, projectId, { status: newStatus });
            await loadProjects(user.id, user.email ?? "");
        } catch (err) {
            console.error(err);
            setError("Failed to update task status.");
        } finally {
            setIsWorking(false);
        }
    };

    const filterTaskList = (tasks: Task[]) =>
        tasks.filter((task) => {
            const statusMatch = statusFilter ? task.status === statusFilter : true;
            const priorityMatch = priorityFilter ? task.priority === priorityFilter : true;
            return statusMatch && priorityMatch;
        });

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0d1117]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 rounded-full border-2 border-[#a855f7] border-t-transparent animate-spin" />
                    <p className="text-slate-400 text-sm tracking-widest uppercase">Loading</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0d1117] p-6 md:p-10">
            <div className="mx-auto max-w-6xl space-y-6">
                <DashboardHeader
                    email={user?.email ?? ""}
                    error={error}
                    onLogout={async () => {
                        try {
                            await logout();
                            router.push("/login");
                        } catch (err) {
                            console.error(err);
                            setError("Could not log out. Please try again.");
                        }
                    }}
                />

                <CreateProjectForm
                    projectName={projectName}
                    projectDescription={projectDescription}
                    projectMembers={projectMembers}
                    isWorking={isWorking}
                    onNameChange={setProjectName}
                    onDescriptionChange={setProjectDescription}
                    onMembersChange={setProjectMembers}
                    onSubmit={handleProjectSubmit}
                />

                <ProjectList
                    projects={projects}
                    tasksByProject={tasksByProject}
                    taskForms={taskForms}
                    editingTask={editingTask}
                    isWorking={isWorking}
                    statusFilter={statusFilter}
                    priorityFilter={priorityFilter}
                    onStatusFilterChange={setStatusFilter}
                    onPriorityFilterChange={setPriorityFilter}
                    getTaskForm={getTaskForm}
                    filterTaskList={filterTaskList}
                    onDeleteProject={handleDeleteProject}
                    onTaskFormChange={handleTaskFormChange}
                    onTaskSave={handleTaskSave}
                    onTaskEdit={handleTaskEdit}
                    onTaskDelete={handleDeleteTask}
                    onCancelTaskEdit={handleCancelTaskEdit}
                />

                <AssignedTaskList
                    assignedTasks={assignedTasks}
                    allProjects={[...projects, ...memberProjects]}
                    isWorking={isWorking}
                    onUpdateStatus={handleUpdateAssignedTaskStatus}
                />
            </div>
        </div>
    );
}