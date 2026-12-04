begin;

do $$
declare
  column_name text;
begin
  foreach column_name in array array[
    'id',
    'user_id',
    'status',
    'processing_started_at',
    'total_score',
    'feedback',
    'completed_at'
  ]
  loop
    if not has_column_privilege(
      'service_role',
      'public.assessment_attempts',
      column_name,
      'select'
    ) then
      raise exception 'service_role must be able to read assessment_attempts.%', column_name;
    end if;
  end loop;

  foreach column_name in array array[
    'status',
    'processing_started_at',
    'total_score',
    'feedback',
    'assessment_method',
    'completed_at'
  ]
  loop
    if not has_column_privilege(
      'service_role',
      'public.assessment_attempts',
      column_name,
      'update'
    ) then
      raise exception 'service_role must be able to update assessment_attempts.%', column_name;
    end if;
  end loop;

  foreach column_name in array array[
    'processing_started_at',
    'total_score',
    'feedback',
    'assessment_method',
    'completed_at'
  ]
  loop
    if has_column_privilege(
      'authenticated',
      'public.assessment_attempts',
      column_name,
      'update'
    ) then
      raise exception 'authenticated users must not update assessment_attempts.%', column_name;
    end if;
  end loop;
end;
$$;

rollback;
