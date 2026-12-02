type EvidenceStatusBadgeProps = {
  label:
    | 'Self-reported'
    | 'Evidence submitted'
    | 'AI-assisted assessment'
    | 'Human reviewed'
    | 'External credential'
  appearance?: 'default' | 'explainer'
}

const dotStyles = {
  'Self-reported': 'bg-slatebody',
  'Evidence submitted': 'bg-teal',
  'AI-assisted assessment': 'bg-navy',
  'Human reviewed': 'bg-success',
  'External credential': 'bg-warning',
}

const explainerDotStyles = {
  'Self-reported': 'bg-slatebody',
  'Evidence submitted': 'bg-navy',
  'AI-assisted assessment': 'bg-coral',
  'Human reviewed': 'bg-success',
  'External credential': 'bg-violet-700',
}

const explainerStyles = {
  'Self-reported': 'border-stone bg-warm text-slatebody',
  'Evidence submitted': 'border-blue-200 bg-blue-50 text-blue-900',
  'AI-assisted assessment': 'border-coral/25 bg-coral/10 text-error',
  'Human reviewed': 'border-success/20 bg-success/10 text-success',
  'External credential': 'border-violet-200 bg-violet-50 text-violet-900',
}

export function EvidenceStatusBadge({ label, appearance = 'default' }: EvidenceStatusBadgeProps) {
  const badgeClasses = appearance === 'explainer'
    ? `inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${explainerStyles[label]}`
    : 'inline-flex items-center gap-2 rounded-md border border-stone bg-white px-2.5 py-1 text-xs font-medium text-navy'
  const dotClass = appearance === 'explainer' ? explainerDotStyles[label] : dotStyles[label]

  return (
    <span className={badgeClasses}>
      <span className={`h-2 w-2 rounded-full ${dotClass}`} aria-hidden="true" />
      {label}
    </span>
  )
}
