-- Storage bucket for report files
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'report-files',
  'report-files',
  true,
  5242880, -- 5 MB
  array['application/pdf']
)
on conflict (id) do nothing;