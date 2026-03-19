-- RBAC: permissions + RLS helpers

alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.user_permissions enable row level security;
alter table public.role_permissions enable row level security;

create policy "roles_read_authenticated"
on public.roles
for select
to authenticated
using (true);

create policy "permissions_read_authenticated"
on public.permissions
for select
to authenticated
using (true);

create policy "user_roles_read_own"
on public.user_roles
for select
to authenticated
using (user_id = auth.uid());

create policy "user_permissions_read_own"
on public.user_permissions
for select
to authenticated
using (user_id = auth.uid());

create policy "role_permissions_read_assigned"
on public.role_permissions
for select
to authenticated
using (
  exists (
    select 1
    from public.user_roles ur
    where ur.user_id = auth.uid()
      and ur.role_id = role_permissions.role_id
  )
);

create or replace function public.get_user_permissions()
returns table(permission_name text)
language sql
stable
security definer
set search_path = public
as $$
  select distinct p.name as permission_name
  from public.permissions p
  join public.role_permissions rp on rp.permission_id = p.id
  join public.user_roles ur on ur.role_id = rp.role_id
  where ur.user_id = auth.uid()
  union
  select distinct p.name as permission_name
  from public.permissions p
  join public.user_permissions up on up.permission_id = p.id
  where up.user_id = auth.uid();
$$;

create or replace function public.has_permission(permission_name text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.get_user_permissions() perms
    where perms.permission_name = $1
  );
$$;

grant execute on function public.get_user_permissions() to authenticated;
grant execute on function public.has_permission(text) to authenticated;

insert into public.roles (name, description)
values
  ('manager', 'Manager role'),
  ('teacher', 'Teacher role'),
  ('student', 'Student role')
on conflict (name) do nothing;

insert into public.permissions (name, description)
values
  ('access.manager', 'Access manager dashboard routes'),
  ('access.teacher', 'Access teacher dashboard routes'),
  ('access.student', 'Access student dashboard routes'),
  ('dashboard.view', 'View dashboards'),
  ('users.teachers.view', 'View teachers'),
  ('users.students.view', 'View students'),
  ('topics.view', 'View topics'),
  ('topics.manage', 'Manage topics'),
  ('subjects.view', 'View subjects'),
  ('subjects.create', 'Create subjects'),
  ('subjects.edit', 'Edit subjects'),
  ('subjects.delete', 'Delete subjects'),
  ('classrooms.view', 'View classrooms'),
  ('classrooms.manage', 'Manage classrooms'),
  ('projects.view', 'View projects'),
  ('exams.view', 'View exams'),
  ('exams.manage', 'Manage exams'),
  ('exams.take', 'Take exams'),
  ('grades.view', 'View grades'),
  ('analytics.view', 'View analytics'),
  ('analytics.sales.view', 'View sales analytics'),
  ('analytics.performance.view', 'View performance analytics'),
  ('settings.view', 'View settings'),
  ('reports.view', 'View reports'),
  ('system_security.view', 'View system security'),
  ('results.view', 'View results'),
  ('profile.view', 'View profile')
on conflict (name) do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.name in (
  'access.manager',
  'dashboard.view',
  'users.teachers.view',
  'users.students.view',
  'topics.view',
  'topics.manage',
  'subjects.view',
  'subjects.create',
  'subjects.edit',
  'subjects.delete',
  'classrooms.view',
  'classrooms.manage',
  'projects.view',
  'exams.view',
  'exams.manage',
  'grades.view',
  'analytics.view',
  'analytics.sales.view',
  'analytics.performance.view',
  'settings.view',
  'reports.view',
  'system_security.view',
  'results.view',
  'profile.view'
)
where r.name = 'manager'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.name in (
  'access.teacher',
  'dashboard.view',
  'topics.view',
  'subjects.view',
  'subjects.edit',
  'classrooms.view',
  'exams.view',
  'exams.manage',
  'grades.view',
  'reports.view',
  'settings.view'
)
where r.name = 'teacher'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.name in (
  'access.student',
  'dashboard.view',
  'classrooms.view',
  'exams.view',
  'exams.take',
  'results.view',
  'profile.view',
  'settings.view'
)
where r.name = 'student'
on conflict do nothing;

create policy "user_roles_read_with_permissions"
on public.user_roles
for select
to authenticated
using (
  public.has_permission('users.teachers.view')
  or public.has_permission('users.students.view')
);

alter table public.profiles enable row level security;
alter table public.class_rooms enable row level security;
alter table public.topics enable row level security;
alter table public.subjects enable row level security;
alter table public.class_students enable row level security;
alter table public.class_subjects enable row level security;
alter table public.subject_exams enable row level security;
alter table public.exam_questions enable row level security;
alter table public.question_options enable row level security;
alter table public.question_answers enable row level security;
alter table public.exam_attempts enable row level security;

create policy "profiles_read_authenticated"
on public.profiles
for select
to authenticated
using (true);

create policy "profiles_insert_own"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "class_rooms_read"
on public.class_rooms
for select
to authenticated
using (public.has_permission('classrooms.view'));

create policy "class_rooms_insert"
on public.class_rooms
for insert
to authenticated
with check (public.has_permission('classrooms.manage'));

create policy "class_rooms_update"
on public.class_rooms
for update
to authenticated
using (public.has_permission('classrooms.manage'))
with check (public.has_permission('classrooms.manage'));

create policy "class_rooms_delete"
on public.class_rooms
for delete
to authenticated
using (public.has_permission('classrooms.manage'));

create policy "topics_read"
on public.topics
for select
to authenticated
using (public.has_permission('topics.view'));

create policy "topics_insert"
on public.topics
for insert
to authenticated
with check (public.has_permission('topics.manage'));

create policy "topics_update"
on public.topics
for update
to authenticated
using (public.has_permission('topics.manage'))
with check (public.has_permission('topics.manage'));

create policy "topics_delete"
on public.topics
for delete
to authenticated
using (public.has_permission('topics.manage'));

create policy "subjects_read"
on public.subjects
for select
to authenticated
using (
  public.has_permission('subjects.view')
  or exists (
    select 1
    from public.class_subjects cs
    join public.class_students cst
      on cst.class_room_id = cs.class_room_id
    where cs.subject_id = public.subjects.id
      and cst.student_id = auth.uid()
  )
);

create policy "subjects_insert"
on public.subjects
for insert
to authenticated
with check (public.has_permission('subjects.create'));

create policy "subjects_update"
on public.subjects
for update
to authenticated
using (public.has_permission('subjects.edit'))
with check (public.has_permission('subjects.edit'));

create policy "subjects_delete"
on public.subjects
for delete
to authenticated
using (public.has_permission('subjects.delete'));

create policy "class_students_read"
on public.class_students
for select
to authenticated
using (public.has_permission('classrooms.view'));

create policy "class_students_insert"
on public.class_students
for insert
to authenticated
with check (public.has_permission('classrooms.manage'));

create policy "class_students_update"
on public.class_students
for update
to authenticated
using (public.has_permission('classrooms.manage'))
with check (public.has_permission('classrooms.manage'));

create policy "class_students_delete"
on public.class_students
for delete
to authenticated
using (public.has_permission('classrooms.manage'));

create policy "class_subjects_read"
on public.class_subjects
for select
to authenticated
using (public.has_permission('classrooms.view'));

create policy "class_subjects_insert"
on public.class_subjects
for insert
to authenticated
with check (public.has_permission('classrooms.manage'));

create policy "class_subjects_update"
on public.class_subjects
for update
to authenticated
using (public.has_permission('classrooms.manage'))
with check (public.has_permission('classrooms.manage'));

create policy "class_subjects_delete"
on public.class_subjects
for delete
to authenticated
using (public.has_permission('classrooms.manage'));

create policy "subject_exams_read"
on public.subject_exams
for select
to authenticated
using (public.has_permission('exams.view'));

create policy "subject_exams_insert"
on public.subject_exams
for insert
to authenticated
with check (public.has_permission('exams.manage'));

create policy "subject_exams_update"
on public.subject_exams
for update
to authenticated
using (public.has_permission('exams.manage'))
with check (public.has_permission('exams.manage'));

create policy "subject_exams_delete"
on public.subject_exams
for delete
to authenticated
using (public.has_permission('exams.manage'));

create policy "exam_questions_read"
on public.exam_questions
for select
to authenticated
using (public.has_permission('exams.view'));

create policy "exam_questions_insert"
on public.exam_questions
for insert
to authenticated
with check (public.has_permission('exams.manage'));

create policy "exam_questions_update"
on public.exam_questions
for update
to authenticated
using (public.has_permission('exams.manage'))
with check (public.has_permission('exams.manage'));

create policy "exam_questions_delete"
on public.exam_questions
for delete
to authenticated
using (public.has_permission('exams.manage'));

create policy "question_options_read"
on public.question_options
for select
to authenticated
using (public.has_permission('exams.view'));

create policy "question_options_insert"
on public.question_options
for insert
to authenticated
with check (public.has_permission('exams.manage'));

create policy "question_options_update"
on public.question_options
for update
to authenticated
using (public.has_permission('exams.manage'))
with check (public.has_permission('exams.manage'));

create policy "question_options_delete"
on public.question_options
for delete
to authenticated
using (public.has_permission('exams.manage'));

create policy "question_answers_read"
on public.question_answers
for select
to authenticated
using (public.has_permission('exams.view'));

create policy "question_answers_insert"
on public.question_answers
for insert
to authenticated
with check (
  public.has_permission('exams.manage')
  or (public.has_permission('exams.take') and student_id = auth.uid())
);

create policy "question_answers_update"
on public.question_answers
for update
to authenticated
using (
  public.has_permission('exams.manage')
  or (public.has_permission('exams.take') and student_id = auth.uid())
)
with check (
  public.has_permission('exams.manage')
  or (public.has_permission('exams.take') and student_id = auth.uid())
);

create policy "question_answers_delete"
on public.question_answers
for delete
to authenticated
using (public.has_permission('exams.manage'));

create policy "exam_attempts_read"
on public.exam_attempts
for select
to authenticated
using (public.has_permission('exams.view'));

create policy "exam_attempts_insert"
on public.exam_attempts
for insert
to authenticated
with check (
  public.has_permission('exams.manage')
  or (public.has_permission('exams.take') and student_id = auth.uid())
);

create policy "exam_attempts_update"
on public.exam_attempts
for update
to authenticated
using (
  public.has_permission('exams.manage')
  or (public.has_permission('exams.take') and student_id = auth.uid())
)
with check (
  public.has_permission('exams.manage')
  or (public.has_permission('exams.take') and student_id = auth.uid())
);

create policy "exam_attempts_delete"
on public.exam_attempts
for delete
to authenticated
using (public.has_permission('exams.manage'));

create policy "profile_images_read"
on storage.objects
for select
to authenticated
using (bucket_id = 'profile-images');

create policy "profile_images_insert"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'profile-images'
  and (public.has_permission('users.teachers.view') or public.has_permission('users.students.view'))
);

create policy "profile_images_update"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'profile-images'
  and (public.has_permission('users.teachers.view') or public.has_permission('users.students.view'))
)
with check (
  bucket_id = 'profile-images'
  and (public.has_permission('users.teachers.view') or public.has_permission('users.students.view'))
);

create policy "profile_images_delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'profile-images'
  and (public.has_permission('users.teachers.view') or public.has_permission('users.students.view'))
);

create policy "topic_images_read"
on storage.objects
for select
to authenticated
using (bucket_id = 'topic-images');

create policy "topic_images_insert"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'topic-images' and public.has_permission('topics.manage'));

create policy "topic_images_update"
on storage.objects
for update
to authenticated
using (bucket_id = 'topic-images' and public.has_permission('topics.manage'))
with check (bucket_id = 'topic-images' and public.has_permission('topics.manage'));

create policy "topic_images_delete"
on storage.objects
for delete
to authenticated
using (bucket_id = 'topic-images' and public.has_permission('topics.manage'));

create policy "subject_images_read"
on storage.objects
for select
to authenticated
using (bucket_id = 'subject-images');

create policy "subject_images_insert"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'subject-images'
  and (public.has_permission('subjects.create') or public.has_permission('subjects.edit'))
);

create policy "subject_images_update"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'subject-images'
  and (public.has_permission('subjects.create') or public.has_permission('subjects.edit'))
)
with check (
  bucket_id = 'subject-images'
  and (public.has_permission('subjects.create') or public.has_permission('subjects.edit'))
);

create policy "subject_images_delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'subject-images'
  and (public.has_permission('subjects.create') or public.has_permission('subjects.edit'))
);

create policy "subject_files_read"
on storage.objects
for select
to authenticated
using (bucket_id = 'subject-files');

create policy "subject_files_insert"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'subject-files'
  and (public.has_permission('subjects.create') or public.has_permission('subjects.edit'))
);

create policy "subject_files_update"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'subject-files'
  and (public.has_permission('subjects.create') or public.has_permission('subjects.edit'))
)
with check (
  bucket_id = 'subject-files'
  and (public.has_permission('subjects.create') or public.has_permission('subjects.edit'))
);

create policy "subject_files_delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'subject-files'
  and (public.has_permission('subjects.create') or public.has_permission('subjects.edit'))
);

create policy "classroom_images_read"
on storage.objects
for select
to authenticated
using (bucket_id = 'classroom-images');

create policy "classroom_images_insert"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'classroom-images' and public.has_permission('classrooms.manage'));

create policy "classroom_images_update"
on storage.objects
for update
to authenticated
using (bucket_id = 'classroom-images' and public.has_permission('classrooms.manage'))
with check (bucket_id = 'classroom-images' and public.has_permission('classrooms.manage'));

create policy "classroom_images_delete"
on storage.objects
for delete
to authenticated
using (bucket_id = 'classroom-images' and public.has_permission('classrooms.manage'));

create policy "report_files_read"
on storage.objects
for select
to authenticated
using (bucket_id = 'report-files');

create policy "report_files_insert"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'report-files' and public.has_permission('classrooms.manage'));

create policy "report_files_update"
on storage.objects
for update
to authenticated
using (bucket_id = 'report-files' and public.has_permission('classrooms.manage'))
with check (bucket_id = 'report-files' and public.has_permission('classrooms.manage'));

create policy "report_files_delete"
on storage.objects
for delete
to authenticated
using (bucket_id = 'report-files' and public.has_permission('classrooms.manage'));
