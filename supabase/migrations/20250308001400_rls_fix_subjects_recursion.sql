-- Fix infinite recursion on subjects RLS by using security definer helpers
-- Ensure has_role exists for environments without 20250308001300_rls_hardening.sql

create or replace function public.has_role(role_name text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = auth.uid()
      and r.name = $1
  );
$$;

grant execute on function public.has_role (text) to authenticated;

create or replace function public.is_teacher_for_subject(subject_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select exists (
    select 1
    from public.subjects s
    where s.id = subject_id
      and s.teacher_id = auth.uid()
  );
$$;

create or replace function public.is_student_in_subject(subject_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select exists (
    select 1
    from public.class_subjects cs
    join public.class_students cst
      on cst.class_room_id = cs.class_room_id
    where cs.subject_id = subject_id
      and cst.student_id = auth.uid()
  );
$$;

grant
execute on function public.is_teacher_for_subject (uuid) to authenticated;

grant
execute on function public.is_student_in_subject (uuid) to authenticated;

drop policy if exists "subjects_read" on public.subjects;

create policy "subjects_read" on public.subjects for
select to authenticated using (
        public.has_role ('manager')
        or public.is_teacher_for_subject (public.subjects.id)
        or public.is_student_in_subject (public.subjects.id)
    );

drop policy if exists "class_subjects_read" on public.class_subjects;

create policy "class_subjects_read" on public.class_subjects for
select to authenticated using (
        public.has_role ('manager')
        or public.is_teacher_for_subject (
            public.class_subjects.subject_id
        )
        or exists (
            select 1
            from public.class_students cst
            where
                cst.class_room_id = public.class_subjects.class_room_id
                and cst.student_id = auth.uid ()
        )
    );

drop policy if exists "class_students_read" on public.class_students;

create policy "class_students_read" on public.class_students for
select to authenticated using (
        public.has_role ('manager')
        or public.class_students.student_id = auth.uid ()
        or exists (
            select 1
            from public.class_subjects cs
            where
                cs.class_room_id = public.class_students.class_room_id
                and public.is_teacher_for_subject (cs.subject_id)
        )
    );