-- ============================================================================
-- Team S — Official Team Portfolio & Content Portal
-- Migration 0005: Add `image_path` to `vision_items` and support attached
--                 images on member Achievement & Project submissions.
--
-- How to run:
--   Supabase Dashboard -> SQL Editor -> New query -> paste -> Run.
-- ============================================================================

begin;

-- 1. Add image_path to vision_items
alter table public.vision_items
  add column if not exists image_path text;

-- 2. Update approve_submission RPC so attached photos on achievement & project
--    submissions are saved onto the newly created draft record automatically.
create or replace function public.approve_submission(
  p_submission_id uuid,
  p_comment text default null,
  p_published_photo_path text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sub public.profile_submissions%rowtype;
  v_new_id uuid;
  v_slug text;
begin
  if not public.is_super_admin() then
    raise exception 'Forbidden: Super Admin access required.';
  end if;

  select * into v_sub
  from public.profile_submissions
  where id = p_submission_id
  for update;

  if not found then
    raise exception 'Submission not found.';
  end if;

  if v_sub.review_status not in ('pending', 'changes_requested') then
    raise exception 'Submission has already been %.', v_sub.review_status;
  end if;

  if v_sub.submission_type = 'profile_update' then
    update public.team_members
    set
      short_intro      = coalesce(v_sub.payload->>'short_intro', short_intro),
      biography        = coalesce(v_sub.payload->>'biography', biography),
      responsibilities = case
        when v_sub.payload ? 'responsibilities'
        then array(select jsonb_array_elements_text(v_sub.payload->'responsibilities'))
        else responsibilities
      end,
      skills = case
        when v_sub.payload ? 'skills'
        then array(select jsonb_array_elements_text(v_sub.payload->'skills'))
        else skills
      end,
      education    = coalesce(v_sub.payload->'education', education),
      social_links = coalesce(v_sub.payload->'social_links', social_links)
    where id = v_sub.team_member_id;

  elsif v_sub.submission_type = 'photo' then
    update public.team_members
    set photo_path = coalesce(p_published_photo_path, v_sub.attachment_path)
    where id = v_sub.team_member_id;

  elsif v_sub.submission_type = 'achievement' then
    v_slug := regexp_replace(lower(coalesce(v_sub.payload->>'title', 'achievement')), '[^a-z0-9]+', '-', 'g');
    v_slug := trim(both '-' from v_slug) || '-' || substr(gen_random_uuid()::text, 1, 6);

    insert into public.achievements (
      slug, title, description, brand_id, achieved_on, image_path, measurable_outcome, status
    )
    values (
      v_slug,
      coalesce(v_sub.payload->>'title', 'Untitled Achievement'),
      v_sub.payload->>'description',
      nullif(v_sub.payload->>'brand_id', '')::uuid,
      nullif(v_sub.payload->>'achieved_on', '')::date,
      p_published_photo_path,
      v_sub.payload->>'measurable_outcome',
      'draft'
    )
    returning id into v_new_id;

    insert into public.achievement_members (achievement_id, team_member_id)
    values (v_new_id, v_sub.team_member_id)
    on conflict do nothing;

  elsif v_sub.submission_type = 'project_contribution' then
    if nullif(v_sub.payload->>'project_id', '') is not null then
      insert into public.project_members (project_id, team_member_id, contribution)
      values (
        (v_sub.payload->>'project_id')::uuid,
        v_sub.team_member_id,
        v_sub.payload->>'contribution'
      )
      on conflict (project_id, team_member_id)
      do update set contribution = excluded.contribution;
    else
      v_slug := regexp_replace(lower(coalesce(v_sub.payload->>'title', 'project')), '[^a-z0-9]+', '-', 'g');
      v_slug := trim(both '-' from v_slug) || '-' || substr(gen_random_uuid()::text, 1, 6);

      insert into public.projects (
        slug, title, summary, description, brand_id, cover_image_path, status
      )
      values (
        v_slug,
        coalesce(v_sub.payload->>'title', 'Untitled Project'),
        v_sub.payload->>'summary',
        v_sub.payload->>'description',
        nullif(v_sub.payload->>'brand_id', '')::uuid,
        p_published_photo_path,
        'draft'
      )
      returning id into v_new_id;

      insert into public.project_members (project_id, team_member_id, contribution)
      values (v_new_id, v_sub.team_member_id, v_sub.payload->>'contribution')
      on conflict do nothing;
    end if;
  end if;

  update public.profile_submissions
  set
    review_status  = 'approved',
    reviewed_by    = auth.uid(),
    reviewed_at    = now(),
    review_comment = p_comment
  where id = p_submission_id;

  return jsonb_build_object(
    'submission_id', p_submission_id,
    'status', 'approved',
    'created_record_id', v_new_id
  );
end;
$$;

commit;
