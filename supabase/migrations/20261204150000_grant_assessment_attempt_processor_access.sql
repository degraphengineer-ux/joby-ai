grant select (
  id,
  user_id,
  status,
  processing_started_at,
  total_score,
  feedback,
  completed_at
)
on table public.assessment_attempts
to service_role;

grant update (
  status,
  processing_started_at,
  total_score,
  feedback,
  assessment_method,
  completed_at
)
on table public.assessment_attempts
to service_role;
