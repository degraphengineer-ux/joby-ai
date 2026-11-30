import { describe, expect, it } from 'vitest'
import { generatedAssessmentSchema } from '../../src/features/assessments/assessmentSchema'

const assessment = {
  title: 'Build a skill demonstration',
  category: 'design',
  description: 'Demonstrate the selected skill with a practical example.',
  instructions: 'Complete a practical task demonstrating the skill, then describe your approach and choices in a written submission.',
  expected_deliverable: 'A practical example and a written explanation of how it demonstrates the skill.',
  difficulty: 'intermediate',
  rubric: {
    dimensions: [
      { criterion: 'Accuracy', max_score: 4, description: 'The submission demonstrates correct use of the skill.' },
      { criterion: 'Clarity', max_score: 4, description: 'The submission explains the process clearly.' },
      { criterion: 'Application', max_score: 4, description: 'The skill is applied to a relevant practical task.' },
    ],
    score_range: { minimum: 0, maximum: 4 },
    total_max_score: 12,
    method_label: 'AI-assisted assessment',
    limitations: 'Advisory only; not an official qualification.',
  },
}

describe('generated assessment validation', () => {
  it('accepts a complete assessment with a fixed, consistent rubric', () => {
    expect(generatedAssessmentSchema.safeParse(assessment).success).toBe(true)
  })

  it('rejects duplicate criteria and totals that do not match the fixed rubric', () => {
    expect(generatedAssessmentSchema.safeParse({
      ...assessment,
      rubric: { ...assessment.rubric, total_max_score: 16 },
    }).success).toBe(false)
    expect(generatedAssessmentSchema.safeParse({
      ...assessment,
      rubric: {
        ...assessment.rubric,
        dimensions: [
          assessment.rubric.dimensions[0],
          { ...assessment.rubric.dimensions[0] },
          assessment.rubric.dimensions[2],
        ],
      },
    }).success).toBe(false)
  })
})
