
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- Storage RLS for palm-scans bucket (user folder = auth.uid())
CREATE POLICY "Users read own palm scans" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'palm-scans' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users upload own palm scans" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'palm-scans' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users delete own palm scans" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'palm-scans' AND (storage.foldername(name))[1] = auth.uid()::text);
