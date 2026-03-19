-- Fix recursion between class_subjects_read and class_students_read

create or replace function public.is_teacher_in_classroom(classroom_id uuid)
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
    join public.subjects s on s.id = cs.subject_id
    where cs.class_room_id = classroom_id
      and s.teacher_id = auth.uid()
  );
$$;

grant execute on function public.is_teacher_in_classroom(uuid) to authenticated;

drop policy if exists "class_students_read" on public.class_students;
create policy "class_students_read"
on public.class_students
for select
to authenticated
using (
  public.has_role('manager')
  or public.class_students.student_id = auth.uid()
  or public.is_teacher_in_classroom(public.class_students.class_room_id)
);
