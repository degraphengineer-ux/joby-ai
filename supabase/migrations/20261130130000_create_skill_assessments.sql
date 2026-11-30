alter table public.assessments
add column owner_user_id uuid;

drop policy if exists "assessments_read_active"
on public.assessments;

create policy "assessments_read_available"
on public.assessments for select
to authenticated
using (
  is_active = true
  and (owner_user_id is null or owner_user_id = auth.uid())
);

drop policy if exists "assessment_attempts_insert_own"
on public.assessment_attempts;

create policy "assessment_attempts_insert_own"
on public.assessment_attempts for insert
to authenticated
with check (
  user_id = auth.uid()
  and status = 'started'
  and total_score is null
  and feedback is null
  and completed_at is null
  and assessment_method = 'ai_assisted'
  and exists (
    select 1
    from public.assessments a
    where a.id = assessment_attempts.assessment_id
      and a.is_active = true
      and (a.owner_user_id is null or a.owner_user_id = auth.uid())
  )
);
