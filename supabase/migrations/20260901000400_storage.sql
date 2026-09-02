-- Product imagery.
--
-- Public read, admin-only write. The bucket carries its own MIME allow-list
-- and size ceiling: the uploader checks both before the request leaves the
-- browser, but that check is a courtesy to the user, not the control. This is
-- the control.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5 MB. Source assets are WebP at 2x layout size; nothing legitimate is larger.
  array['image/webp', 'image/jpeg', 'image/png', 'image/avif']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Anyone may read an image; that is what makes the bucket usable as a CDN
-- origin for next/image. Scoped to this bucket alone.
create policy "product images are publicly readable"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

create policy "admins upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and is_admin());

create policy "admins replace product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and is_admin())
  with check (bucket_id = 'product-images' and is_admin());

create policy "admins delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and is_admin());
