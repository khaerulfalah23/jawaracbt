-- Supabase schema for Jawara CBT Online

create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create table if not exists public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    name varchar(150),
    email varchar(255) unique,
    photo_url text,
    gender varchar(16),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.class_rooms (
    id uuid primary key default gen_random_uuid (),
    name varchar(150),
    photo_url text,
    grade int,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.topics (
    id uuid primary key default gen_random_uuid (),
    name varchar(150),
    about text,
    photo_url text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.subjects (
    id uuid primary key default gen_random_uuid (),
    name varchar(150),
    tagline varchar(200),
    photo_url text,
    content_url jsonb,
    about text,
    topic_id uuid references public.topics (id) on delete set null,
    teacher_id uuid references public.profiles (id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.class_students (
    id uuid primary key default gen_random_uuid (),
    student_id uuid references public.profiles (id) on delete cascade,
    class_room_id uuid references public.class_rooms (id) on delete cascade,
    has_passed boolean default false,
    rapport varchar(255),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.class_subjects (
    id uuid primary key default gen_random_uuid (),
    class_room_id uuid references public.class_rooms (id) on delete cascade,
    subject_id uuid references public.subjects (id) on delete cascade,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.subject_exams (
    id uuid primary key default gen_random_uuid (),
    subject_id uuid references public.subjects (id) on delete cascade,
    name varchar(150),
    about text,
    started_at timestamptz,
    ended_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.exam_questions (
    id uuid primary key default gen_random_uuid (),
    subject_exam_id uuid references public.subject_exams (id) on delete cascade,
    name varchar(255),
    timer_seconds int,
    type varchar(50),
    points int,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.question_options (
    id uuid primary key default gen_random_uuid (),
    exam_question_id uuid references public.exam_questions (id) on delete cascade,
    is_correct boolean default false,
    name varchar(255),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.question_answers (
    id uuid primary key default gen_random_uuid (),
    exam_question_id uuid references public.exam_questions (id) on delete cascade,
    student_id uuid references public.profiles (id) on delete cascade,
    selected_option_id uuid references public.question_options (id) on delete set null,
    answer_text text,
    started_at timestamptz,
    deadline_at timestamptz,
    has_passed boolean default false,
    points_earned int,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.exam_attempts (
    id uuid primary key default gen_random_uuid (),
    student_id uuid references public.profiles (id) on delete cascade,
    subject_exam_id uuid references public.subject_exams (id) on delete cascade,
    is_completed boolean default false,
    total_questions int,
    answered_questions int,
    attempt_started_at timestamptz,
    deadline_at timestamptz,
    completed_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.roles (
    id uuid primary key default gen_random_uuid (),
    name varchar(100) unique,
    description varchar(255),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.permissions (
    id uuid primary key default gen_random_uuid (),
    name varchar(150) unique,
    description varchar(255),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
    user_id uuid references public.profiles (id) on delete cascade,
    role_id uuid references public.roles (id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (user_id, role_id)
);

create table if not exists public.user_permissions (
    user_id uuid references public.profiles (id) on delete cascade,
    permission_id uuid references public.permissions (id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (user_id, permission_id)
);

create table if not exists public.role_permissions (
    role_id uuid references public.roles (id) on delete cascade,
    permission_id uuid references public.permissions (id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (role_id, permission_id)
);

create index if not exists idx_subjects_topic_id on public.subjects (topic_id);

create index if not exists idx_subjects_teacher_id on public.subjects (teacher_id);

create index if not exists idx_class_students_student_id on public.class_students (student_id);

create index if not exists idx_class_students_class_room_id on public.class_students (class_room_id);

create index if not exists idx_class_subjects_class_room_id on public.class_subjects (class_room_id);

create index if not exists idx_class_subjects_subject_id on public.class_subjects (subject_id);

create index if not exists idx_subject_exams_subject_id on public.subject_exams (subject_id);

create index if not exists idx_exam_questions_subject_exam_id on public.exam_questions (subject_exam_id);

create index if not exists idx_question_options_exam_question_id on public.question_options (exam_question_id);

create index if not exists idx_question_answers_exam_question_id on public.question_answers (exam_question_id);

create index if not exists idx_question_answers_student_id on public.question_answers (student_id);

create unique index if not exists idx_question_answers_unique on public.question_answers (exam_question_id, student_id);

create index if not exists idx_exam_attempts_student_id on public.exam_attempts (student_id);

create index if not exists idx_exam_attempts_subject_exam_id on public.exam_attempts (subject_exam_id);

create unique index if not exists idx_exam_attempts_unique on public.exam_attempts (subject_exam_id, student_id);

create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger set_class_rooms_updated_at
before update on public.class_rooms
for each row execute function public.set_updated_at();

create trigger set_topics_updated_at
before update on public.topics
for each row execute function public.set_updated_at();

create trigger set_subjects_updated_at
before update on public.subjects
for each row execute function public.set_updated_at();

create trigger set_class_students_updated_at
before update on public.class_students
for each row execute function public.set_updated_at();

create trigger set_class_subjects_updated_at
before update on public.class_subjects
for each row execute function public.set_updated_at();

create trigger set_subject_exams_updated_at
before update on public.subject_exams
for each row execute function public.set_updated_at();

create trigger set_exam_questions_updated_at
before update on public.exam_questions
for each row execute function public.set_updated_at();

create trigger set_question_options_updated_at
before update on public.question_options
for each row execute function public.set_updated_at();

create trigger set_question_answers_updated_at
before update on public.question_answers
for each row execute function public.set_updated_at();

create trigger set_exam_attempts_updated_at
before update on public.exam_attempts
for each row execute function public.set_updated_at();

create trigger set_roles_updated_at
before update on public.roles
for each row execute function public.set_updated_at();

create trigger set_permissions_updated_at
before update on public.permissions
for each row execute function public.set_updated_at();

alter table public.profiles disable row level security;

alter table public.class_rooms disable row level security;

alter table public.topics disable row level security;

alter table public.subjects disable row level security;

alter table public.class_students disable row level security;

alter table public.class_subjects disable row level security;

alter table public.subject_exams disable row level security;

alter table public.exam_questions disable row level security;

alter table public.question_options disable row level security;

alter table public.question_answers disable row level security;

alter table public.exam_attempts disable row level security;

alter table public.roles disable row level security;

alter table public.permissions disable row level security;

alter table public.user_roles disable row level security;

alter table public.user_permissions disable row level security;

alter table public.role_permissions disable row level security;
