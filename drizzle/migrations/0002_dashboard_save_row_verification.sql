CREATE OR REPLACE FUNCTION public.save_dashboard_record(p_table text, p_id uuid, p_fields jsonb, p_children jsonb, p_gallery jsonb DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE parent_key text; allowed_children text[]; child_name text; items jsonb; column_list text; item jsonb; media_uuid uuid; idx integer; join_name text; affected integer;
BEGIN
 IF NOT public.can_edit_content(auth.uid()) THEN RAISE EXCEPTION 'Editor access required'; END IF;
 IF p_table='tours' THEN parent_key:='tour_id'; allowed_children:=ARRAY['tour_itinerary_items','tour_inclusions','tour_faqs','tour_addons']; join_name:='tour_gallery';
 ELSIF p_table='bikes' THEN parent_key:='bike_id'; allowed_children:=ARRAY['bike_specs','bike_addons']; join_name:='bike_gallery';
 ELSIF p_table='journal_posts' THEN parent_key:='post_id'; allowed_children:=ARRAY['journal_chapters'];
 ELSE RAISE EXCEPTION 'Unsupported content type'; END IF;
 IF p_fields ?| ARRAY['id','created_at','updated_at'] THEN RAISE EXCEPTION 'Identity fields cannot be changed'; END IF;
 SELECT string_agg(format('%I', key), ',') INTO column_list FROM jsonb_object_keys(p_fields) key;
 IF column_list IS NULL THEN RAISE EXCEPTION 'No fields supplied'; END IF;
 EXECUTE format('UPDATE public.%I SET (%s) = (SELECT %s FROM jsonb_populate_record(NULL::public.%I, $1)) WHERE id=$2',p_table,column_list,column_list,p_table) USING p_fields,p_id;
 GET DIAGNOSTICS affected = ROW_COUNT;
 IF affected=0 THEN RAISE EXCEPTION 'Record not found or access denied'; END IF;
 FOR child_name,items IN SELECT key,value FROM jsonb_each(p_children) LOOP
  IF NOT child_name=ANY(allowed_children) THEN RAISE EXCEPTION 'Unsupported child collection'; END IF;
  EXECUTE format('DELETE FROM public.%I WHERE %I=$1',child_name,parent_key) USING p_id;
  idx:=0;
  FOR item IN SELECT value FROM jsonb_array_elements(items) LOOP
   item:=item || jsonb_build_object('id',gen_random_uuid(),parent_key,p_id,'position',idx,'created_at',now(),'updated_at',now());
   EXECUTE format('INSERT INTO public.%I SELECT * FROM jsonb_populate_record(NULL::public.%I,$1)',child_name,child_name) USING item;
   idx:=idx+1;
  END LOOP;
 END LOOP;
 IF p_gallery IS NOT NULL AND join_name IS NOT NULL THEN
  EXECUTE format('DELETE FROM public.%I WHERE %I=$1',join_name,parent_key) USING p_id;
  idx:=0;
  FOR item IN SELECT value FROM jsonb_array_elements(p_gallery) LOOP
   SELECT id INTO media_uuid FROM public.media WHERE url=item->>'url' LIMIT 1;
   IF media_uuid IS NULL THEN
    INSERT INTO public.media(storage_path,url,alt,uploaded_by) VALUES (item->>'url',item->>'url',item->>'alt',auth.uid()) RETURNING id INTO media_uuid;
   ELSIF item ? 'alt' THEN UPDATE public.media SET alt=item->>'alt' WHERE id=media_uuid;
   END IF;
   EXECUTE format('INSERT INTO public.%I (%I,media_id,position) VALUES ($1,$2,$3)',join_name,parent_key) USING p_id,media_uuid,idx;
   idx:=idx+1;
  END LOOP;
 END IF;
END; $$;
REVOKE ALL ON FUNCTION public.save_dashboard_record(text,uuid,jsonb,jsonb,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_dashboard_record(text,uuid,jsonb,jsonb,jsonb) TO authenticated,service_role;