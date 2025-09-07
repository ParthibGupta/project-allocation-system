-- Database schema for Project Allocation System
-- Run this SQL in Supabase Dashboard → SQL Editor

-- Universal skills
CREATE TABLE IF NOT EXISTS skills (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text UNIQUE NOT NULL
);

-- Groups (created first due to circular reference with profiles)
CREATE TABLE IF NOT EXISTS groups (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    max_size int NOT NULL DEFAULT 5,
    created_by uuid, -- will be linked to profiles later
    created_at timestamp DEFAULT now()
);

-- Profiles (students + admins in one table, extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    unikey text, -- only used for students
    full_name text NOT NULL,
    email text UNIQUE NOT NULL,
    role text CHECK (role IN ('student', 'admin')) NOT NULL DEFAULT 'student',
    group_id uuid REFERENCES groups(id) ON DELETE SET NULL,
    created_at timestamp DEFAULT now()
);

-- Add foreign key constraint for groups.created_by after profiles table exists
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'groups_created_by_fkey' 
                   AND table_name = 'groups') THEN
        ALTER TABLE groups ADD CONSTRAINT groups_created_by_fkey 
        FOREIGN KEY (created_by) REFERENCES profiles(id) ON DELETE SET NULL;
    END IF;
END $$;

-- Relation: many-to-many (profiles ↔ skills)
CREATE TABLE IF NOT EXISTS profile_skills (
    profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    skill_id uuid REFERENCES skills(id) ON DELETE CASCADE,
    level int DEFAULT 1, -- optional: skill level (1–5)
    PRIMARY KEY (profile_id, skill_id)
);

-- Projects
CREATE TABLE IF NOT EXISTS projects (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    client_name text,
    description text,
    created_by uuid REFERENCES profiles(id) ON DELETE SET NULL, -- must be admin
    created_at timestamp DEFAULT now()
);

-- Relation: many-to-many (projects ↔ skills)
CREATE TABLE IF NOT EXISTS project_skills (
    project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
    skill_id uuid REFERENCES skills(id) ON DELETE CASCADE,
    weight int DEFAULT 1,
    PRIMARY KEY (project_id, skill_id)
);

-- Group preferences (1 group → up to 5 projects)
CREATE TABLE IF NOT EXISTS group_preferences (
    group_id uuid REFERENCES groups(id) ON DELETE CASCADE,
    project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
    rank int CHECK (rank BETWEEN 1 AND 5),
    UNIQUE (group_id, rank),
    PRIMARY KEY (group_id, project_id)
);

-- Allocations (final assignments)
CREATE TABLE IF NOT EXISTS allocations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id uuid REFERENCES groups(id) ON DELETE CASCADE,
    project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
    allocated_at timestamp DEFAULT now(),
    UNIQUE (group_id) -- each group gets exactly one project
);

-- Optional: Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_group_id ON profiles(group_id);
CREATE INDEX IF NOT EXISTS idx_projects_created_by ON projects(created_by);
CREATE INDEX IF NOT EXISTS idx_allocations_group_id ON allocations(group_id);
CREATE INDEX IF NOT EXISTS idx_allocations_project_id ON allocations(project_id);
