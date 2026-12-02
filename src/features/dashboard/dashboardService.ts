import { supabase } from '../../lib/supabase'
import type { Profile } from '../profile/profileSchema'

export type DashboardActivity = {
  id: string
  type: 'profile' | 'skill' | 'evidence' | 'assessment'
  label: string
  detail: string
  href: string
  createdAt: string
}

export type SkillLevelCounts = Record<'beginner' | 'intermediate' | 'advanced' | 'expert' | 'unsure', number>

export type DashboardData = {
  profile: Profile | null
  skillCount: number
  evidenceCount: number
  completedAssessmentCount: number
  activities: DashboardActivity[]
  recentSkillLevels: SkillLevelCounts
  recentEvidenceVisibility: { private: number; public: number }
  recentAssessmentScores: number[]
}

function getClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add the project URL and publishable key.')
  }
  return supabase
}

function requireCount(count: number | null): number {
  if (count === null) throw new Error('Supabase did not return a record count.')
  return count
}

function getAssessmentTitle(value: unknown): string | null {
  const assessment = Array.isArray(value) ? value[0] : value
  if (typeof assessment !== 'object' || assessment === null || !('title' in assessment)) return null
  return typeof assessment.title === 'string' ? assessment.title : null
}

function getFeedbackMaxScore(value: unknown): number | null {
  if (typeof value !== 'object' || value === null || !('total_max_score' in value)) return null
  return typeof value.total_max_score === 'number' && value.total_max_score > 0
    ? value.total_max_score
    : null
}

function evidenceTypeLabel(value: string): string {
  switch (value) {
    case 'project_url': return 'Project URL'
    case 'github_url': return 'GitHub project'
    case 'document': return 'Document'
    case 'text_sample': return 'Work sample'
    default: return 'Evidence'
  }
}

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const client = getClient()
  const [
    profileResult,
    skillCountResult,
    evidenceCountResult,
    completedCountResult,
    skillsResult,
    evidenceResult,
    attemptsResult,
    completedScoresResult,
  ] = await Promise.all([
    client.from('profiles').select('*').eq('id', userId).maybeSingle(),
    client.from('skills').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    client.from('evidence').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    client
      .from('assessment_attempts')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('status', 'completed'),
    client.from('skills').select('id,name,created_at,self_reported_level').eq('user_id', userId).order('created_at', { ascending: false }).limit(5),
    client.from('evidence').select('id,title,created_at,evidence_type,visibility').eq('user_id', userId).order('created_at', { ascending: false }).limit(5),
    client
      .from('assessment_attempts')
      .select('id,status,created_at,completed_at,total_score,feedback,assessment_method,assessment:assessments(title)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10),
    client
      .from('assessment_attempts')
      .select('id,total_score')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .not('total_score', 'is', null)
      .order('completed_at', { ascending: false })
      .limit(5),
  ])

  const results = [
    profileResult,
    skillCountResult,
    evidenceCountResult,
    completedCountResult,
    skillsResult,
    evidenceResult,
    attemptsResult,
    completedScoresResult,
  ]
  const failed = results.find((result) => result.error)
  if (failed?.error) throw failed.error

  const profile = profileResult.data as Profile | null
  const skillCount = requireCount(skillCountResult.count)
  const evidenceCount = requireCount(evidenceCountResult.count)
  const completedAssessmentCount = requireCount(completedCountResult.count)

  const recentSkillLevels: SkillLevelCounts = {
    beginner: 0,
    intermediate: 0,
    advanced: 0,
    expert: 0,
    unsure: 0,
  }
  for (const skill of skillsResult.data ?? []) {
    switch (skill.self_reported_level) {
      case 'beginner': recentSkillLevels.beginner += 1; break
      case 'intermediate': recentSkillLevels.intermediate += 1; break
      case 'advanced': recentSkillLevels.advanced += 1; break
      case 'expert': recentSkillLevels.expert += 1; break
      case 'unsure': recentSkillLevels.unsure += 1; break
      default: break
    }
  }

  const recentEvidenceVisibility = { private: 0, public: 0 }
  for (const evidence of evidenceResult.data ?? []) {
    if (evidence.visibility === 'public') recentEvidenceVisibility.public += 1
    else if (evidence.visibility === 'private') recentEvidenceVisibility.private += 1
  }

  const activities: DashboardActivity[] = [
    ...(skillsResult.data ?? []).map((skill) => ({
      id: `skill-${skill.id}`,
      type: 'skill' as const,
      label: `Skill added: ${skill.name}`,
      detail: `${skill.self_reported_level.charAt(0).toUpperCase()}${skill.self_reported_level.slice(1)} · Self-reported`,
      href: '/skills',
      createdAt: skill.created_at,
    })),
    ...(evidenceResult.data ?? []).map((evidence) => ({
      id: `evidence-${evidence.id}`,
      type: 'evidence' as const,
      label: `Evidence added: ${evidence.title}`,
      detail: `${evidenceTypeLabel(evidence.evidence_type)} · ${evidence.visibility === 'public' ? 'Public' : 'Private'}`,
      href: '/evidence',
      createdAt: evidence.created_at,
    })),
    ...(attemptsResult.data ?? []).map((attempt) => ({
      id: `attempt-${attempt.id}`,
      type: 'assessment' as const,
      label: `${
        attempt.status === 'completed'
          ? 'Assessment completed'
          : attempt.status === 'failed'
            ? 'Assessment needs retry'
            : attempt.status === 'started'
              ? 'Assessment started'
              : 'Assessment submitted'
      }: ${getAssessmentTitle(attempt.assessment) ?? 'Practical assessment'}`,
      detail: attempt.status === 'completed'
        ? [
            typeof attempt.total_score === 'number'
              ? `Scored ${attempt.total_score}${getFeedbackMaxScore(attempt.feedback) ? `/${getFeedbackMaxScore(attempt.feedback)}` : ''}`
              : 'Completed',
            attempt.assessment_method === 'human_review' ? 'Human-reviewed' : 'AI-assisted',
          ].join(' · ')
        : attempt.status === 'failed'
          ? 'Evaluation could not be completed'
          : attempt.status === 'processing'
            ? 'Evaluation in progress'
            : attempt.status === 'submitted'
              ? 'Saved and awaiting feedback'
              : 'In progress',
      href: '/assessments',
      createdAt: attempt.completed_at ?? attempt.created_at,
    })),
    ...(profile ? [{
      id: `profile-${profile.id}`,
      type: 'profile' as const,
      label: 'Profile updated',
      detail: 'Your profile details',
      href: '/settings',
      createdAt: profile.updated_at,
    }] : []),
  ]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 6)

  return {
    profile,
    skillCount,
    evidenceCount,
    completedAssessmentCount,
    activities,
    recentSkillLevels,
    recentEvidenceVisibility,
    recentAssessmentScores: (completedScoresResult.data ?? [])
      .map((attempt) => attempt.total_score)
      .filter((score): score is number => typeof score === 'number')
      .reverse(),
  }
}
