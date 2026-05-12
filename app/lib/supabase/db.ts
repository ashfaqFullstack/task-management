import { supabase } from './client'
import { uploadToCloudinary } from '../cloudinary'
import type { Database } from './client'

type Project = Database['public']['Tables']['projects']['Row']
type Task = Database['public']['Tables']['tasks']['Row']
type TaskStatus = 'todo' | 'in-progress' | 'done'
type TaskPriority = 'low' | 'medium' | 'high'

export type { Project, Task, TaskStatus, TaskPriority }

export async function createProject({
    name,
    description,
    createdByUid,
    createdByEmail,
    members,
}: {
    name: string
    description: string
    createdByUid: string
    createdByEmail: string
    members: string[]
}) {
    const { data, error } = await supabase
        .from('projects')
        .insert({
            name,
            description,
            created_by_uid: createdByUid,
            created_by_email: createdByEmail,
            members,
        })
        .select()
        .single()

    if (error) {
        throw error
    }

    return data
}

export async function fetchProjectsForUser(userId: string) {
    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('created_by_uid', userId)
        .order('created_at', { ascending: false })

    if (error) {
        throw error
    }

    return data
}

export async function fetchProjectsByMembership(userEmail: string) {
    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .contains('members', [userEmail])
        .order('created_at', { ascending: false })

    if (error) {
        throw error
    }

    return data
}

export async function deleteProject(projectId: string) {
    // First delete all tasks in the project
    const { error: tasksError } = await supabase
        .from('tasks')
        .delete()
        .eq('project_id', projectId)

    if (tasksError) {
        throw tasksError
    }

    // Then delete the project
    const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId)

    if (error) {
        throw error
    }
}

export async function createTask({
    projectId,
    title,
    description,
    status,
    priority,
    dueDate,
    assignedToEmail,
    file,
}: {
    projectId: string
    title: string
    description: string
    status: TaskStatus
    priority: TaskPriority
    dueDate: string | null
    assignedToEmail: string
    file?: File | null
}) {
    let attachmentUrl: string | null = null
    let attachmentName: string | null = null

    if (file) {
        attachmentUrl = await uploadToCloudinary(file, `projects/${projectId}/tasks`)
        attachmentName = file.name
    }

    const { data, error } = await supabase
        .from('tasks')
        .insert({
            project_id: projectId,
            title,
            description,
            status,
            priority,
            due_date: dueDate,
            assigned_to_email: assignedToEmail,
            attachment_url: attachmentUrl,
            attachment_name: attachmentName,
        })
        .select()
        .single()

    if (error) {
        throw error
    }

    return data
}

export async function fetchTasksForProject(projectId: string) {
    const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false })

    if (error) {
        throw error
    }

    return data
}

export async function fetchTasksAssignedToUser(userEmail: string) {
    const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('assigned_to_email', userEmail)
        .order('created_at', { ascending: false })

    if (error) {
        throw error
    }

    return data
}

export async function updateTask(
    taskId: string,
    projectId: string,
    updates: Partial<{
        title: string
        description: string
        status: TaskStatus
        priority: TaskPriority
        dueDate: string | null
        assignedToEmail: string
        file: File | null
    }>
) {
    const payload: Record<string, unknown> = {}

    if (updates.title !== undefined) payload.title = updates.title
    if (updates.description !== undefined) payload.description = updates.description
    if (updates.status !== undefined) payload.status = updates.status
    if (updates.priority !== undefined) payload.priority = updates.priority
    if (updates.dueDate !== undefined) payload.due_date = updates.dueDate
    if (updates.assignedToEmail !== undefined) payload.assigned_to_email = updates.assignedToEmail

    if (updates.file) {
        const attachmentUrl = await uploadToCloudinary(updates.file, `projects/${projectId}/tasks`)
        payload.attachment_url = attachmentUrl
        payload.attachment_name = updates.file.name
    }

    const { data, error } = await supabase
        .from('tasks')
        .update(payload)
        .eq('id', taskId)
        .select()
        .single()

    if (error) {
        throw error
    }

    return data
}

export async function deleteTask(taskId: string) {
    const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)

    if (error) {
        throw error
    }
}