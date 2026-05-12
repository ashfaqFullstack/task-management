import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export type Database = {
    public: {
        Tables: {
            projects: {
                Row: {
                    id: string
                    name: string
                    description: string
                    created_by_uid: string
                    created_by_email: string
                    members: string[]
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    name: string
                    description: string
                    created_by_uid: string
                    created_by_email: string
                    members: string[]
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    name?: string
                    description?: string
                    created_by_uid?: string
                    created_by_email?: string
                    members?: string[]
                    created_at?: string
                    updated_at?: string
                }
            }
            tasks: {
                Row: {
                    id: string
                    project_id: string
                    title: string
                    description: string
                    status: 'todo' | 'in-progress' | 'done'
                    priority: 'low' | 'medium' | 'high'
                    due_date: string | null
                    assigned_to_email: string
                    attachment_url: string | null
                    attachment_name: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id?: string
                    project_id: string
                    title: string
                    description: string
                    status: 'todo' | 'in-progress' | 'done'
                    priority: 'low' | 'medium' | 'high'
                    due_date?: string | null
                    assigned_to_email: string
                    attachment_url?: string | null
                    attachment_name?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    project_id?: string
                    title?: string
                    description?: string
                    status?: 'todo' | 'in-progress' | 'done'
                    priority?: 'low' | 'medium' | 'high'
                    due_date?: string | null
                    assigned_to_email?: string
                    attachment_url?: string | null
                    attachment_name?: string | null
                    created_at?: string
                    updated_at?: string
                }
            }
        }
    }
}