alter table public.profiles
  add column if not exists contact_email text,
  add column if not exists phone text,
  add column if not exists website text,
  add column if not exists address text,
  add column if not exists social_links jsonb not null default '{}'::jsonb,
  add column if not exists share_contact_details boolean not null default false,
  add column if not exists share_avatar boolean not null default false;

alter table public.profiles
  drop constraint if exists profiles_contact_email_length,
  drop constraint if exists profiles_phone_length,
  drop constraint if exists profiles_website_http,
  drop constraint if exists profiles_address_length,
  drop constraint if exists profiles_social_links_object;

alter table public.profiles
  add constraint profiles_contact_email_length
    check (contact_email is null or char_length(contact_email) <= 254),
  add constraint profiles_phone_length
    check (phone is null or char_length(phone) <= 40),
  add constraint profiles_website_http
    check (
      website is null
      or (
        char_length(website) <= 2048
        and website ~* '^https?://'
        and website !~* '^https?://[^/]*@'
      )
    ),
  add constraint profiles_address_length
    check (address is null or char_length(address) <= 200),
  add constraint profiles_social_links_object
    check (
      jsonb_typeof(social_links) = 'object'
      and (social_links - 'linkedin' - 'github' - 'instagram' - 'facebook' - 'x' - 'youtube' - 'tiktok') = '{}'::jsonb
      and (social_links->'linkedin' is null or jsonb_typeof(social_links->'linkedin') = 'string')
      and (social_links->'github' is null or jsonb_typeof(social_links->'github') = 'string')
      and (social_links->'instagram' is null or jsonb_typeof(social_links->'instagram') = 'string')
      and (social_links->'facebook' is null or jsonb_typeof(social_links->'facebook') = 'string')
      and (social_links->'x' is null or jsonb_typeof(social_links->'x') = 'string')
      and (social_links->'youtube' is null or jsonb_typeof(social_links->'youtube') = 'string')
      and (social_links->'tiktok' is null or jsonb_typeof(social_links->'tiktok') = 'string')
      and (
        coalesce(social_links->>'linkedin', '') = ''
        or (
          char_length(social_links->>'linkedin') <= 2048
          and social_links->>'linkedin' ~* '^https?://'
          and social_links->>'linkedin' !~* '^https?://[^/]*@'
        )
      )
      and (
        coalesce(social_links->>'github', '') = ''
        or (
          char_length(social_links->>'github') <= 2048
          and social_links->>'github' ~* '^https?://'
          and social_links->>'github' !~* '^https?://[^/]*@'
        )
      )
      and (
        coalesce(social_links->>'instagram', '') = ''
        or (
          char_length(social_links->>'instagram') <= 2048
          and social_links->>'instagram' ~* '^https?://'
          and social_links->>'instagram' !~* '^https?://[^/]*@'
        )
      )
      and (
        coalesce(social_links->>'facebook', '') = ''
        or (
          char_length(social_links->>'facebook') <= 2048
          and social_links->>'facebook' ~* '^https?://'
          and social_links->>'facebook' !~* '^https?://[^/]*@'
        )
      )
      and (
        coalesce(social_links->>'x', '') = ''
        or (
          char_length(social_links->>'x') <= 2048
          and social_links->>'x' ~* '^https?://'
          and social_links->>'x' !~* '^https?://[^/]*@'
        )
      )
      and (
        coalesce(social_links->>'youtube', '') = ''
        or (
          char_length(social_links->>'youtube') <= 2048
          and social_links->>'youtube' ~* '^https?://'
          and social_links->>'youtube' !~* '^https?://[^/]*@'
        )
      )
      and (
        coalesce(social_links->>'tiktok', '') = ''
        or (
          char_length(social_links->>'tiktok') <= 2048
          and social_links->>'tiktok' ~* '^https?://'
          and social_links->>'tiktok' !~* '^https?://[^/]*@'
        )
      )
    );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'profile-avatars',
  'profile-avatars',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.profile_avatar_is_shared(p_path text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.avatar_path = p_path
      and p.is_public
      and p.share_avatar
  );
$$;

revoke all on function public.profile_avatar_is_shared(text) from public;
grant execute on function public.profile_avatar_is_shared(text) to anon, authenticated;

drop policy if exists "profile_avatars_owner_select" on storage.objects;
drop policy if exists "profile_avatars_shared_select" on storage.objects;
drop policy if exists "profile_avatars_owner_insert" on storage.objects;
drop policy if exists "profile_avatars_owner_update" on storage.objects;
drop policy if exists "profile_avatars_owner_delete" on storage.objects;

create policy "profile_avatars_owner_select"
on storage.objects for select
to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "profile_avatars_shared_select"
on storage.objects for select
to anon, authenticated
using (
  bucket_id = 'profile-avatars'
  and public.profile_avatar_is_shared(name)
);

create policy "profile_avatars_owner_insert"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "profile_avatars_owner_update"
on storage.objects for update
to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "profile_avatars_owner_delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'profile-avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create or replace function public.get_public_passport_v3(p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  with passport_owner as (
    select p.*
    from public.profiles p
    where p.is_public
      and p.public_slug = p_slug
      and p_slug ~ '^[A-Za-z0-9_-]{12,64}$'
  )
  select public.get_public_passport_v2(p_slug) || jsonb_build_object(
    'contact_details',
      case when p.share_contact_details then jsonb_build_object(
        'email', p.contact_email,
        'phone', p.phone,
        'website', p.website,
        'address', p.address,
        'social_links', jsonb_build_object(
          'linkedin', nullif(p.social_links->>'linkedin', ''),
          'github', nullif(p.social_links->>'github', ''),
          'instagram', nullif(p.social_links->>'instagram', ''),
          'facebook', nullif(p.social_links->>'facebook', ''),
          'x', nullif(p.social_links->>'x', ''),
          'youtube', nullif(p.social_links->>'youtube', ''),
          'tiktok', nullif(p.social_links->>'tiktok', '')
        )
      ) else jsonb_build_object(
        'email', null,
        'phone', null,
        'website', null,
        'address', null,
        'social_links', jsonb_build_object(
          'linkedin', null,
          'github', null,
          'instagram', null,
          'facebook', null,
          'x', null,
          'youtube', null,
          'tiktok', null
        )
      ) end,
    'avatar_path', case when p.share_avatar then p.avatar_path else null end,
    'skills', coalesce((
      select jsonb_agg(jsonb_build_object(
        'name', s.name,
        'category', s.category,
        'proficiency', s.self_reported_level,
        'verified', s.verified_level is not null,
        'status_labels', jsonb_build_array('Self-reported')
          || case when s.verified_level is not null then jsonb_build_array('Verified') else '[]'::jsonb end,
        'evidence', '[]'::jsonb
      ) order by s.name)
      from public.skills s
      where s.user_id = p.id
    ), '[]'::jsonb),
    'evidence', coalesce((
      select jsonb_agg(jsonb_build_object(
        'title', e.title,
        'evidence_type', e.evidence_type,
        'description', e.description,
        'source_url', case
          when e.evidence_type in ('project_url', 'github_url') then e.source_url
          else null
        end,
        'submitted_at', e.created_at,
        'human_reviewed', exists (
          select 1 from public.review_records r where r.evidence_id = e.id
        ),
        'external_credential_verified', exists (
          select 1 from public.external_credential_verifications v where v.evidence_id = e.id
        ),
        'linked_skills', coalesce((
          select jsonb_agg(jsonb_build_object(
            'name', s.name,
            'verified', s.verified_level is not null
          ) order by s.name)
          from public.skill_evidence se
          join public.skills s on s.id = se.skill_id
          where se.evidence_id = e.id
            and s.user_id = p.id
        ), '[]'::jsonb)
      ) order by e.created_at desc)
      from public.evidence e
      where e.user_id = p.id
        and e.visibility = 'public'
    ), '[]'::jsonb),
    'credentials', coalesce((
      select jsonb_agg(jsonb_build_object(
        'title', c.title,
        'credential_type', c.credential_type,
        'issuer_name', c.issuer_name,
        'description', c.description,
        'issued_at', c.issued_at,
        'expires_at', c.expires_at,
        'status', c.status,
        'credential_identifier', null
      ) order by c.issued_at desc nulls last)
      from public.passport_credentials c
      where c.user_id = p.id
        and c.visibility = 'public'
    ), '[]'::jsonb),
    'experience', coalesce((
      select jsonb_agg(jsonb_build_object(
        'experience_type', e.experience_type,
        'title', e.title,
        'organization', e.organization,
        'description', e.description,
        'location', e.location,
        'started_at', e.started_at,
        'ended_at', e.ended_at,
        'is_current', e.is_current
      ) order by e.started_at desc nulls last)
      from public.passport_experiences e
      where e.user_id = p.id
        and e.visibility = 'public'
    ), '[]'::jsonb)
  )
  from passport_owner p;
$$;

create or replace function public.get_passport_share_v2(p_token text)
returns jsonb
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  with link as (
    select l.*
    from public.passport_share_links l
    where l.token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
      and l.revoked_at is null
      and (l.expires_at is null or l.expires_at > now())
      and p_token ~ '^[A-Fa-f0-9]{64}$'
  )
  select public.get_passport_share(p_token) || jsonb_build_object(
    'contact_details',
      case when 'profile' = any(l.sections) and p.share_contact_details then jsonb_build_object(
        'email', p.contact_email,
        'phone', p.phone,
        'website', p.website,
        'address', p.address,
        'social_links', jsonb_build_object(
          'linkedin', nullif(p.social_links->>'linkedin', ''),
          'github', nullif(p.social_links->>'github', ''),
          'instagram', nullif(p.social_links->>'instagram', ''),
          'facebook', nullif(p.social_links->>'facebook', ''),
          'x', nullif(p.social_links->>'x', ''),
          'youtube', nullif(p.social_links->>'youtube', ''),
          'tiktok', nullif(p.social_links->>'tiktok', '')
        )
      ) else jsonb_build_object(
        'email', null,
        'phone', null,
        'website', null,
        'address', null,
        'social_links', jsonb_build_object(
          'linkedin', null,
          'github', null,
          'instagram', null,
          'facebook', null,
          'x', null,
          'youtube', null,
          'tiktok', null
        )
      ) end,
    'avatar_path',
      case when 'profile' = any(l.sections) and p.share_avatar and p.is_public
        then p.avatar_path
        else null
      end,
    'skills', case when 'skills' = any(l.sections) then coalesce((
      select jsonb_agg(jsonb_build_object(
        'name', s.name,
        'category', s.category,
        'proficiency', s.self_reported_level,
        'verified', s.verified_level is not null,
        'status_labels', jsonb_build_array('Self-reported')
          || case when s.verified_level is not null then jsonb_build_array('Verified') else '[]'::jsonb end,
        'evidence', '[]'::jsonb
      ) order by s.name)
      from public.skills s
      where s.user_id = p.id
        and s.id = any(l.skill_ids)
    ), '[]'::jsonb) else '[]'::jsonb end,
    'evidence', case when 'skills' = any(l.sections) then coalesce((
      select jsonb_agg(jsonb_build_object(
        'title', e.title,
        'evidence_type', e.evidence_type,
        'description', e.description,
        'source_url', case
          when e.evidence_type in ('project_url', 'github_url') then e.source_url
          else null
        end,
        'submitted_at', e.created_at,
        'human_reviewed', exists (
          select 1 from public.review_records r where r.evidence_id = e.id
        ),
        'external_credential_verified', exists (
          select 1 from public.external_credential_verifications v where v.evidence_id = e.id
        ),
        'linked_skills', coalesce((
          select jsonb_agg(jsonb_build_object(
            'name', s.name,
            'verified', s.verified_level is not null
          ) order by s.name)
          from public.skill_evidence se
          join public.skills s on s.id = se.skill_id
          where se.evidence_id = e.id
            and s.id = any(l.skill_ids)
        ), '[]'::jsonb)
      ) order by e.created_at desc)
      from public.evidence e
      where e.user_id = p.id
        and e.visibility = 'public'
        and exists (
          select 1
          from public.skill_evidence se
          where se.evidence_id = e.id
            and se.skill_id = any(l.skill_ids)
        )
    ), '[]'::jsonb) else '[]'::jsonb end,
    'credentials', case when 'credentials' = any(l.sections) then coalesce((
      select jsonb_agg(jsonb_build_object(
        'title', c.title,
        'credential_type', c.credential_type,
        'issuer_name', c.issuer_name,
        'description', c.description,
        'issued_at', c.issued_at,
        'expires_at', c.expires_at,
        'status', c.status,
        'credential_identifier', null
      ) order by c.issued_at desc nulls last)
      from public.passport_credentials c
      where c.user_id = p.id
        and c.visibility = 'public'
        and c.id = any(l.credential_ids)
    ), '[]'::jsonb) else '[]'::jsonb end,
    'experience', case when 'experience' = any(l.sections) then coalesce((
      select jsonb_agg(jsonb_build_object(
        'experience_type', e.experience_type,
        'title', e.title,
        'organization', e.organization,
        'description', e.description,
        'location', e.location,
        'started_at', e.started_at,
        'ended_at', e.ended_at,
        'is_current', e.is_current
      ) order by e.started_at desc nulls last)
      from public.passport_experiences e
      where e.user_id = p.id
        and e.visibility = 'public'
        and e.id = any(l.experience_ids)
    ), '[]'::jsonb) else '[]'::jsonb end
  )
  from link l
  join public.profiles p on p.id = l.user_id;
$$;

revoke all on function public.get_public_passport_v3(text) from public, anon, authenticated;
grant execute on function public.get_public_passport_v3(text) to anon, authenticated;
revoke all on function public.get_passport_share_v2(text) from public, anon, authenticated;
grant execute on function public.get_passport_share_v2(text) to anon, authenticated;
