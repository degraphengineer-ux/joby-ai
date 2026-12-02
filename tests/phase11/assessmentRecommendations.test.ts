import { describe, expect, it } from 'vitest'
import { recommendAssessments } from '../../src/features/assessments/assessmentRecommendations'
import type { Assessment } from '../../src/features/assessments/assessmentSchema'
import type { Skill } from '../../src/features/skills/skillSchema'

const assessment = (
  overrides: Partial<Assessment> = {},
): Assessment => ({
  id: '550e8400-e29b-41d4-a716-446655440000',
  title: 'Build a web page with HTML and CSS',
  category: 'web_development',
  description: 'Create a responsive web page and explain your design choices.',
  instructions: 'Use HTML and CSS to build the page.',
  expected_deliverable: 'A working web page with a short explanation.',
  rubric: {
    dimensions: [{ criterion: 'Responsive layout', max_score: 4, description: 'The page adapts to screen sizes.' }],
  },
  difficulty: 'beginner',
  is_active: true,
  ...overrides,
})

const skill = (overrides: Partial<Skill> = {}): Skill => ({
  id: 'skill-1',
  user_id: 'user-1',
  name: 'HTML and CSS',
  category: 'Web Development',
  self_reported_level: 'beginner',
  description: '',
  skill_type: 'hard_skill',
  taxonomy_framework: null,
  taxonomy_code: null,
  verified_level: null,
  verified_at: null,
  verified_by_credential_id: null,
  source: 'user',
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
  ...overrides,
})

describe('assessment recommendations', () => {
  it('recommends tasks that match a user skill and includes the skill name', () => {
    const recommendations = recommendAssessments([assessment()], [skill()])

    expect(recommendations).toHaveLength(1)
    expect(recommendations[0].matchedSkills).toContain('HTML and CSS')
  })

  it('does not recommend unrelated tasks just because their difficulty matches', () => {
    const unrelated = assessment({
      title: 'Write a customer support response',
      category: 'customer_support',
      description: 'Respond to a customer asking for a refund.',
      instructions: 'Write a clear reply explaining the refund process.',
      expected_deliverable: 'A customer support email.',
    })

    expect(recommendAssessments([unrelated], [skill()])).toEqual([])
  })

  it('ranks an assessment at the user skill level ahead of another matching task', () => {
    const advanced = assessment({
      id: '550e8400-e29b-41d4-a716-446655440001',
      title: 'Build an advanced HTML and CSS page',
      difficulty: 'advanced',
    })

    const recommendations = recommendAssessments([advanced, assessment()], [skill()])

    expect(recommendations[0].assessment.difficulty).toBe('beginner')
  })
})
