-- Storage bucket for topic images
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'topic-images',
  'topic-images',
  true,
  2097152, -- 2 MB
  array['image/png', 'image/jpg', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;