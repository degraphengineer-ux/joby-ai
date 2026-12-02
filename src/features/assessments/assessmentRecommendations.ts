import type { Skill } from '../skills/skillSchema'
import type { Assessment } from './assessmentSchema'

export type AssessmentRecommendation = {
  assessment: Assessment
  matchedSkills: string[]
  score: number
}

const ignoredWords = new Set([
  'about', 'after', 'and', 'are', 'can', 'for', 'from', 'have', 'into',
  'make', 'more', 'one', 'that', 'the', 'their', 'then', 'this', 'through',
  'use', 'using', 'with', 'you', 'your',
])

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

function getTokens(value: string) {
  return normalizeText(value)
    .split(/\s+/)
    .filter((token) => token.length > 1 && !ignoredWords.has(token))
}

function getOverlap(tokens: string[], assessmentTokens: Set<string>) {
  return [...new Set(tokens)].filter((token) => assessmentTokens.has(token))
}

function preferredDifficulty(skill: Skill): Assessment['difficulty'] | null {
  switch (skill.self_reported_level) {
    case 'beginner':
      return 'beginner'
    case 'intermediate':
      return 'intermediate'
    case 'advanced':
    case 'expert':
      return 'advanced'
    default:
      return null
  }
}

export function recommendAssessments(
  assessments: Assessment[],
  skills: Skill[],
): AssessmentRecommendation[] {
  return assessments
    .map((assessment) => {
      const searchableText = normalizeText([
        assessment.title,
        assessment.category,
        assessment.description,
        assessment.instructions,
        assessment.expected_deliverable,
        ...assessment.rubric.dimensions.flatMap(({ criterion, description }) => [criterion, description]),
      ].join(' '))
      const assessmentTokens = new Set(getTokens(searchableText))
      const matchedSkills: string[] = []
      let score = 0

      for (const skill of skills) {
        const normalizedName = normalizeText(skill.name)
        const normalizedCategory = normalizeText(skill.category ?? '')
        const nameTokens = getTokens(skill.name)
        const categoryTokens = getTokens(skill.category ?? '')
        const descriptionTokens = getTokens(skill.description ?? '')
        const nameMatches = normalizedName.length > 1 && ` ${searchableText} `.includes(` ${normalizedName} `)
        const categoryMatches = normalizedCategory.length > 2
          && ` ${searchableText} `.includes(` ${normalizedCategory} `)
        const nameOverlap = getOverlap(nameTokens, assessmentTokens)
        const categoryOverlap = getOverlap(categoryTokens, assessmentTokens)
        const descriptionOverlap = getOverlap(descriptionTokens, assessmentTokens)

        const skillScore =
          (nameMatches ? 8 : 0)
          + nameOverlap.length * 3
          + (categoryMatches ? 5 : 0)
          + categoryOverlap.length * 2
          + Math.min(descriptionOverlap.length, 3)

        if (skillScore === 0 && descriptionOverlap.length < 2) continue

        matchedSkills.push(skill.name)
        score += skillScore + (preferredDifficulty(skill) === assessment.difficulty ? 1 : 0)
      }

      return { assessment, matchedSkills, score }
    })
    .filter((recommendation) => recommendation.matchedSkills.length > 0)
    .sort((left, right) =>
      right.score - left.score
      || right.matchedSkills.length - left.matchedSkills.length
      || left.assessment.title.localeCompare(right.assessment.title),
    )
}
