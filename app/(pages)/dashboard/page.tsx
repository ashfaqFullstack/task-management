"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { logout, subscribeAuthState } from "@/app/lib/firebase/auth";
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
} from "@/app/lib/firebase/db";
import type { User } from "firebase/auth";

type TaskFormState = {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string;
    assignedToEmail: string;
    attachment: File | null;
};

const defaultTaskForm = (email: string): TaskFormState => ({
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

    // console.log(user, "user here ");

    useEffect(() => {
        const unsubscribe = subscribeAuthState((currentUser) => {
            setUser(currentUser);
            setLoading(false);

            if (!currentUser) {
                router.push("/login");
                return;
            }

            console.log(currentUser)

            loadProjects(currentUser.uid, currentUser.email ?? "");
        });

        return () => unsubscribe();
    }, [router]);

    const loadProjects = async (uid: string, email: string) => {
        setIsWorking(true);
        try {
            // Load projects created by user
            const projectList = await fetchProjectsForUser(uid);
            setProjects(projectList);

            // Load tasks for each created project
            const tasksMap: Record<string, Task[]> = {};
            await Promise.all(
                projectList.map(async (project) => {
                    tasksMap[project.id] = await fetchTasksForProject(project.id);
                })
            );
            setTasksByProject(tasksMap);

            // Load projects where user is a member
            const memberProjectList = await fetchProjectsByMembership(email);
            setMemberProjects(memberProjectList);

            // Load tasks assigned to user
            const assignedTaskList = await fetchTasksAssignedToUser(email);
            setAssignedTasks(assignedTaskList);
        } catch (err) {
            console.error(err);
            setError("Unable to load projects. Please refresh.");
        } finally {
            setIsWorking(false);
        }
    };

    const getTaskForm = (projectId: string) => {
        return taskForms[projectId] ?? defaultTaskForm(user?.email ?? "");
    };

    const handleProjectSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!user) return;
        setError(null);
        setIsWorking(true);

        try {
            const members = Array.from(
                new Set(
                    [user.email ?? "", ...projectMembers
                        .split(",")
                        .map((member) => member.trim())
                        .filter(Boolean)]
                )
            );

            await createProject({
                name: projectName,
                description: projectDescription,
                createdByUid: user.uid,
                createdByEmail: user.email ?? "",
                members,
            });

            setProjectName("");
            setProjectDescription("");
            setProjectMembers("");
            await loadProjects(user.uid, user.email ?? "");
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
            await loadProjects(user.uid, user.email ?? "");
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
            [projectId]: {
                ...getTaskForm(projectId),
                [field]: value,
            },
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

            await loadProjects(user.uid, user.email ?? "");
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
                dueDate: task.dueDate ? task.dueDate.toDate().toISOString().slice(0, 10) : "",
                assignedToEmail: task.assignedToEmail,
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
            await loadProjects(user.uid, user.email ?? "");
        } catch (err) {
            console.error(err);
            setError("Failed to delete task.");
        } finally {
            setIsWorking(false);
        }
    };

    const handleUpdateAssignedTaskStatus = async (taskId: string, projectId: string, newStatus: TaskStatus) => {
        if (!user) return;
        setError(null);
        setIsWorking(true);

        try {
            await updateTask(taskId, projectId, { status: newStatus });
            await loadProjects(user.uid, user.email ?? "");
        } catch (err) {
            console.error(err);
            setError("Failed to update task status.");
        } finally {
            setIsWorking(false);
        }
    };

    const filterTaskList = (tasks: Task[]) => {
        return tasks.filter((task) => {
            const statusMatch = statusFilter ? task.status === statusFilter : true;
            const priorityMatch = priorityFilter ? task.priority === priorityFilter : true;
            return statusMatch && priorityMatch;
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            <div className="mx-auto max-w-6xl space-y-8">
                <div className="rounded-3xl bg-white p-8 shadow-lg">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-3xl font-semibold">Dashboard</h1>
                            <p className="mt-2 text-slate-600">Welcome back, {user?.email ?? "user"}.</p>
                        </div>
                        <button
                            onClick={async () => {
                                try {
                                    await logout();
                                    router.push("/login");
                                } catch (err) {
                                    console.error(err);
                                    setError("Could not log out. Please try again.");
                                }
                            }}
                            className="w-full rounded-2xl bg-slate-900 px-6 py-3 text-white transition hover:bg-slate-700 sm:w-auto"
                        >
                            Logout
                        </button>
                    </div>

                    {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
                </div>

                <div className="rounded-3xl bg-white p-8 shadow-lg">
                    <h2 className="text-2xl font-semibold">Create a new project</h2>
                    <form className="mt-6 space-y-4" onSubmit={handleProjectSubmit}>
                        <div className="grid gap-4 md:grid-cols-2">
                            <label className="block">
                                <span className="text-sm font-medium">Project name</span>
                                <input
                                    value={projectName}
                                    onChange={(event) => setProjectName(event.target.value)}
                                    className="mt-1 w-full rounded-xl border px-3 py-2"
                                    required
                                />
                            </label>

                            <label className="block">
                                <span className="text-sm font-medium">Member emails (comma separated)</span>
                                <input
                                    value={projectMembers}
                                    onChange={(event) => setProjectMembers(event.target.value)}
                                    className="mt-1 w-full rounded-xl border px-3 py-2"
                                    placeholder="example@example.com, another@example.com"
                                />
                            </label>
                        </div>

                        <label className="block">
                            <span className="text-sm font-medium">Description</span>
                            <textarea
                                value={projectDescription}
                                onChange={(event) => setProjectDescription(event.target.value)}
                                className="mt-1 w-full rounded-xl border px-3 py-2"
                                rows={4}
                            />
                        </label>

                        <button
                            type="submit"
                            disabled={isWorking}
                            className="rounded-2xl bg-slate-900 px-6 py-3 text-white hover:bg-slate-700 disabled:opacity-60"
                        >
                            Create project
                        </button>
                    </form>
                </div>

                <div className="rounded-3xl bg-white p-8 shadow-lg">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h2 className="text-2xl font-semibold">Your projects</h2>
                            <p className="mt-1 text-slate-600">Create projects, add tasks, and manage work in one place.</p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <select
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value)}
                                className="rounded-2xl border px-4 py-2"
                            >
                                <option value="">Filter by status</option>
                                <option value="todo">Todo</option>
                                <option value="in-progress">In progress</option>
                                <option value="done">Done</option>
                            </select>
                            <select
                                value={priorityFilter}
                                onChange={(event) => setPriorityFilter(event.target.value)}
                                className="rounded-2xl border px-4 py-2"
                            >
                                <option value="">Filter by priority</option>
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </div>

                    <div className="mt-8 space-y-6">
                        {projects.length === 0 ? (
                            <div className="rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-600">
                                No projects yet. Create a project to add tasks.
                            </div>
                        ) : (
                            projects.map((project) => {
                                const projectTasks = filterTaskList(tasksByProject[project.id] ?? []);
                                const members = project.members.length > 0 ? project.members : [project.createdByEmail];
                                const taskForm = getTaskForm(project.id);
                                const isEditing = editingTask?.projectId === project.id;

                                return (
                                    <div key={project.id} className="rounded-3xl border border-slate-200 p-6">
                                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                            <div>
                                                <h3 className="text-xl font-semibold">{project.name}</h3>
                                                <p className="mt-2 text-slate-600">{project.description}</p>
                                                <p className="mt-3 text-sm text-slate-500">Members: {members.join(", ")}</p>
                                            </div>
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => handleDeleteProject(project.id)}
                                                    disabled={isWorking}
                                                    className="rounded-2xl border border-red-500 px-4 py-2 text-red-600 hover:bg-red-50 disabled:opacity-60"
                                                >
                                                    Delete project
                                                </button>
                                            </div>
                                        </div>

                                        <div className="mt-6 rounded-3xl bg-slate-50 p-6">
                                            <h4 className="text-lg font-semibold">Add a task</h4>
                                            <div className="mt-4 grid gap-4 md:grid-cols-2">
                                                <label className="block">
                                                    <span className="text-sm font-medium">Title</span>
                                                    <input
                                                        type="text"
                                                        value={taskForm.title}
                                                        onChange={(event) => handleTaskFormChange(project.id, "title", event.target.value)}
                                                        className="mt-1 w-full rounded-xl border px-3 py-2"
                                                    />
                                                </label>
                                                <label className="block">
                                                    <span className="text-sm font-medium">Status</span>
                                                    <select
                                                        value={taskForm.status}
                                                        onChange={(event) => handleTaskFormChange(project.id, "status", event.target.value)}
                                                        className="mt-1 w-full rounded-xl border px-3 py-2"
                                                    >
                                                        <option value="todo">Todo</option>
                                                        <option value="in-progress">In progress</option>
                                                        <option value="done">Done</option>
                                                    </select>
                                                </label>
                                                <label className="block">
                                                    <span className="text-sm font-medium">Priority</span>
                                                    <select
                                                        value={taskForm.priority}
                                                        onChange={(event) => handleTaskFormChange(project.id, "priority", event.target.value)}
                                                        className="mt-1 w-full rounded-xl border px-3 py-2"
                                                    >
                                                        <option value="low">Low</option>
                                                        <option value="medium">Medium</option>
                                                        <option value="high">High</option>
                                                    </select>
                                                </label>
                                                <label className="block">
                                                    <span className="text-sm font-medium">Due date</span>
                                                    <input
                                                        type="date"
                                                        value={taskForm.dueDate}
                                                        onChange={(event) => handleTaskFormChange(project.id, "dueDate", event.target.value)}
                                                        className="mt-1 w-full rounded-xl border px-3 py-2"
                                                    />
                                                </label>
                                            </div>

                                            <label className="mt-4 block">
                                                <span className="text-sm font-medium">Description</span>
                                                <textarea
                                                    value={taskForm.description}
                                                    onChange={(event) => handleTaskFormChange(project.id, "description", event.target.value)}
                                                    className="mt-1 w-full rounded-xl border px-3 py-2"
                                                    rows={3}
                                                />
                                            </label>

                                            <label className="mt-4 block">
                                                <span className="text-sm font-medium">Assigned to</span>
                                                <select
                                                    value={taskForm.assignedToEmail}
                                                    onChange={(event) => handleTaskFormChange(project.id, "assignedToEmail", event.target.value)}
                                                    className="mt-1 w-full rounded-xl border px-3 py-2"
                                                >
                                                    {members.map((member) => (
                                                        <option key={member} value={member}>
                                                            {member}
                                                        </option>
                                                    ))}
                                                </select>
                                            </label>

                                            <label className="mt-4 block">
                                                <span className="text-sm font-medium">Attachment</span>
                                                <input
                                                    type="file"
                                                    onChange={(event) =>
                                                        handleTaskFormChange(project.id, "attachment", event.target.files?.[0] ?? null)
                                                    }
                                                    className="mt-1 w-full rounded-xl border px-3 py-2"
                                                />
                                            </label>

                                            <div className="mt-5 flex flex-wrap gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() => handleTaskSave(project.id)}
                                                    disabled={isWorking}
                                                    className="rounded-2xl bg-slate-900 px-6 py-3 text-white hover:bg-slate-700 disabled:opacity-60"
                                                >
                                                    {isEditing ? "Save task" : "Add task"}
                                                </button>
                                                {isEditing ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCancelTaskEdit(project.id)}
                                                        className="rounded-2xl border border-slate-300 bg-white px-6 py-3 text-slate-700 hover:bg-slate-100"
                                                    >
                                                        Cancel
                                                    </button>
                                                ) : null}
                                            </div>
                                        </div>

                                        <div className="mt-8">
                                            <h4 className="text-lg font-semibold">Tasks</h4>
                                            {projectTasks.length === 0 ? (
                                                <p className="mt-3 text-slate-600">No tasks yet. Add one above.</p>
                                            ) : (
                                                <div className="mt-4 space-y-4">
                                                    {projectTasks.map((task) => (
                                                        <div key={task.id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                                                            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                                                                <div>
                                                                    <div className="flex items-center gap-3">
                                                                        <h5 className="text-lg font-semibold">{task.title}</h5>
                                                                        {task.status === "done" && (
                                                                            <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
                                                                                Done
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <p className="mt-1 text-slate-600">{task.description || "No description"}</p>
                                                                    <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-500">
                                                                        <span>Status: {task.status}</span>
                                                                        <span>Priority: {task.priority}</span>
                                                                        <span>Assigned to: {task.assignedToEmail}</span>
                                                                        {task.dueDate ? (
                                                                            <span>Due: {task.dueDate.toDate().toLocaleDateString()}</span>
                                                                        ) : null}
                                                                    </div>
                                                                    {task.attachmentUrl ? (
                                                                        <p className="mt-2 text-sm text-slate-500">
                                                                            Attachment:{" "}
                                                                            <a href={task.attachmentUrl} target="_blank" rel="noreferrer" className="text-slate-900 underline">
                                                                                {task.attachmentName || "Download file"}
                                                                            </a>
                                                                        </p>
                                                                    ) : null}
                                                                </div>
                                                                <div className="flex gap-3">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleTaskEdit(project.id, task)}
                                                                        className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-100"
                                                                    >
                                                                        Edit
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleDeleteTask(project.id, task.id)}
                                                                        className="rounded-2xl border border-red-500 px-4 py-2 text-red-600 hover:bg-red-50"
                                                                    >
                                                                        Delete
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                <div className="rounded-3xl bg-white p-8 shadow-lg">
                    <h2 className="text-2xl font-semibold">Tasks assigned to you</h2>
                    <p className="mt-1 text-slate-600">View tasks assigned to you across all member projects.</p>

                    <div className="mt-8 space-y-4">
                        {assignedTasks.length === 0 ? (
                            <div className="rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-600">
                                No tasks assigned to you yet.
                            </div>
                        ) : (
                            assignedTasks.map((task) => {
                                const project = [...projects, ...memberProjects].find((p) => p.id === task.projectId);
                                return (
                                    <div key={task.id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                                        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                                            <div>
                                                <h5 className="text-lg font-semibold">{task.title}</h5>
                                                <p className="text-sm text-slate-500">
                                                    {project ? `Project: ${project.name}` : "Project not found"}
                                                </p>
                                                <p className="mt-1 text-slate-600">{task.description || "No description"}</p>
                                                <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-500">
                                                    <span>Priority: {task.priority}</span>
                                                    {task.dueDate ? (
                                                        <span>Due: {task.dueDate.toDate().toLocaleDateString()}</span>
                                                    ) : null}
                                                </div>
                                                <div className="mt-3 flex items-center gap-3">
                                                    <label className="text-sm font-medium">Status:</label>
                                                    <select
                                                        value={task.status}
                                                        onChange={(event) =>
                                                            handleUpdateAssignedTaskStatus(task.id, task.projectId, event.target.value as TaskStatus)
                                                        }
                                                        disabled={isWorking}
                                                        className="rounded-xl border px-3 py-1 text-sm disabled:opacity-60"
                                                    >
                                                        <option value="todo">Todo</option>
                                                        <option value="in-progress">In progress</option>
                                                        <option value="done">Done</option>
                                                    </select>
                                                </div>
                                                {task.attachmentUrl ? (
                                                    <p className="mt-2 text-sm text-slate-500">
                                                        Attachment:{" "}
                                                        <a
                                                            href={task.attachmentUrl}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="text-slate-900 underline"
                                                        >
                                                            {task.attachmentName || "Download file"}
                                                        </a>
                                                    </p>
                                                ) : null}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};