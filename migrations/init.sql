-- =====================================================
--  BANK EXAM MVP - SUPABASE DATABASE SCHEMA
-- =====================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- =====================================================
-- Table: admin_users
-- =====================================================
create table if not exists admin_users (
    id uuid primary key default gen_random_uuid(),
    email text unique not null,
    password_hash text not null,
    role text default 'admin',
    created_at timestamp default now()
);

-- =====================================================
-- Table: exam_templates
-- =====================================================
create table if not exists exam_templates (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    duration_minutes int not null,
    pass_mark int not null,
    created_at timestamp default now()
);

-- =====================================================
-- Table: questions
-- =====================================================
create table if not exists questions (
    id uuid primary key default gen_random_uuid(),
    template_id uuid references exam_templates(id) on delete cascade,
    question_type text not null,   -- 'mcq', 'essay', 'image', 'iq-shape'
    question_text text,
    image_url text,
    correct_answer text,
    marks int default 1,
    created_at timestamp default now()
);

-- =====================================================
-- Table: question_choices (for MCQ)
-- =====================================================
create table if not exists question_choices (
    id uuid primary key default gen_random_uuid(),
    question_id uuid references questions(id) on delete cascade,
    choice_text text not null
);

-- =====================================================
-- Table: scheduled_exams
-- =====================================================
create table if not exists scheduled_exams (
    id uuid primary key default gen_random_uuid(),
    template_id uuid references exam_templates(id) on delete cascade,
    exam_date date not null,
    start_time time not null,
    end_time time not null,
    created_at timestamp default now()
);

-- =====================================================
-- Table: candidates
-- =====================================================
create table if not exists candidates (
    id uuid primary key default gen_random_uuid(),
    exam_id uuid references scheduled_exams(id) on delete cascade,
    name text not null,
    email text not null,
    nic text not null,
    exam_link text,
    link_token text unique,
    created_at timestamp default now()
);

-- =====================================================
-- Table: candidate_answers
-- =====================================================
create table if not exists candidate_answers (
    id uuid primary key default gen_random_uuid(),
    candidate_id uuid references candidates(id) on delete cascade,
    question_id uuid references questions(id) on delete cascade,
    answer_text text,
    answer_choice text,
    ai_score int,
    mcq_score int,
    total_score int,
    created_at timestamp default now()
);

-- =====================================================
-- Table: mail_queue
-- =====================================================
create table if not exists mail_queue (
    id uuid primary key default gen_random_uuid(),
    candidate_id uuid references candidates(id) on delete cascade,
    subject text,
    body text,
    sent boolean default false,
    error text,
    created_at timestamp default now()
);

-- =====================================================
-- Table: grade_queue
-- =====================================================
create table if not exists grade_queue (
    id uuid primary key default gen_random_uuid(),
    candidate_answer_id uuid references candidate_answers(id) on delete cascade,
    processed boolean default false,
    created_at timestamp default now()
);

-- =====================================================
-- Indices for performance
-- =====================================================
create index if not exists idx_candidate_exam_id on candidates(exam_id);
create index if not exists idx_answers_candidate_id on candidate_answers(candidate_id);
create index if not exists idx_mail_queue_sent on mail_queue(sent);
create index if not exists idx_grade_queue_processed on grade_queue(processed);

-- =====================================================
-- Row-Level Security (RLS) - basic guidance
-- =====================================================
-- Enable RLS for admin_users, candidates, scheduled_exams, answers
-- You can restrict access per admin or candidate:
-- Example: Only allow admin to select/update exam_templates
-- Enable RLS: ALTER TABLE exam_templates ENABLE ROW LEVEL SECURITY;

-- Example policy for admin_users table
-- CREATE POLICY "admin access" ON admin_users
--    FOR SELECT USING (auth.role() = 'admin');

-- For candidates: allow only their own data access
-- CREATE POLICY "candidate access" ON candidates
--    FOR SELECT USING (auth.uid() = id);

-- Actual RLS policies should be adjusted based on Supabase Auth or JWT claims.
