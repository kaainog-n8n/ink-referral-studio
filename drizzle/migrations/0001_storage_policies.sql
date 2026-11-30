CREATE POLICY "references own read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'references' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin()));
CREATE POLICY "references own insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'references' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "references own delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'references' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin()));
CREATE POLICY "portfolio admin insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'portfolio' AND public.is_admin());
CREATE POLICY "portfolio admin update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'portfolio' AND public.is_admin()) WITH CHECK (bucket_id = 'portfolio' AND public.is_admin());
CREATE POLICY "portfolio admin delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'portfolio' AND public.is_admin());