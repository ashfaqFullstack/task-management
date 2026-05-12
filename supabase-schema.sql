-- Create projects table
CREATE TABLE projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_by_uid TEXT NOT NULL,
  created_by_email TEXT NOT NULL,
  members TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create tasks table
CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT CHECK (status IN ('todo', 'in-progress', 'done')) DEFAULT 'todo',
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
  due_date TIMESTAMP WITH TIME ZONE,
  assigned_to_email TEXT NOT NULL,
  attachment_url TEXT,
  attachment_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_projects_created_by_uid ON projects(created_by_uid);
CREATE INDEX idx_projects_members ON projects USING GIN(members);
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_assigned_to_email ON tasks(assigned_to_email);
CREATE INDEX idx_tasks_status ON tasks(status);

-- Enable Row Level Security (RLS)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Create policies for projects
CREATE POLICY "Users can view projects they created or are members of" ON projects
  FOR SELECT USING (
    auth.uid()::text = created_by_uid OR
    auth.email() = ANY(members)
  );

CREATE POLICY "Users can create projects" ON projects
  FOR INSERT WITH CHECK (auth.uid()::text = created_by_uid);

CREATE POLICY "Users can update projects they created" ON projects
  FOR UPDATE USING (auth.uid()::text = created_by_uid);

CREATE POLICY "Users can delete projects they created" ON projects
  FOR DELETE USING (auth.uid()::text = created_by_uid);

-- Create policies for tasks
CREATE POLICY "Users can view tasks in projects they have access to" ON tasks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = tasks.project_id
      AND (projects.created_by_uid = auth.uid()::text OR auth.email() = ANY(projects.members))
    )
  );

CREATE POLICY "Users can create tasks in projects they have access to" ON tasks
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = tasks.project_id
      AND (projects.created_by_uid = auth.uid()::text OR auth.email() = ANY(projects.members))
    )
  );

CREATE POLICY "Users can update tasks in projects they have access to" ON tasks
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = tasks.project_id
      AND (projects.created_by_uid = auth.uid()::text OR auth.email() = ANY(projects.members))
    )
  );

CREATE POLICY "Users can delete tasks in projects they have access to" ON tasks
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = tasks.project_id
      AND (projects.created_by_uid = auth.uid()::text OR auth.email() = ANY(projects.members))
    )
  );