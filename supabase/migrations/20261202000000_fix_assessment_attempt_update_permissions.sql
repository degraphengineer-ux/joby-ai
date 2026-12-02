grant update (
  submission_text,
  submission_url,
  status,
  submitted_at,
  ai_skill_context_consent
)
on table public.assessment_attempts
to authenticated;
