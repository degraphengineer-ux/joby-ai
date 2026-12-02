import { ArrowRight } from '../../components/ui/icons'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { SelectField } from '../../components/ui/SelectField'
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/Feedback'
import { PageContainer } from '../../components/layout/PageContainer'
import { PageHeading } from '../../components/layout/PageHeading'
import { displayDatabaseError } from '../../lib/displayErrors'
import { useAuth } from '../auth/useAuth'
import type { Skill } from '../skills/skillSchema'
import { listSkills } from '../skills/skillsService'
import type { Assessment } from './assessmentSchema'
import { recommendAssessments } from './assessmentRecommendations'
import { listActiveAssessments } from './assessmentsService'
import { AIQuizSection } from './AIQuizSection'
import { SkillAssessmentCreator } from './SkillAssessmentCreator'

export function AssessmentsPage() {
  const { user } = useAuth()
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [skills, setSkills] = useState<Skill[]>([])
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Assessment['difficulty']>('all')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSkillsLoading, setIsSkillsLoading] = useState(true)
  const [skillsError, setSkillsError] = useState<string | null>(null)
  const userId = user?.id

  useEffect(() => {
    let active = true
    setIsLoading(true)
    setLoadError(null)
    listActiveAssessments()
      .then((result) => {
        if (active) setAssessments(result)
      })
      .catch((cause: unknown) => {
        if (active) setLoadError(displayDatabaseError(cause))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    setIsSkillsLoading(Boolean(userId))
    setSkillsError(null)
    if (userId) {
      listSkills(userId)
        .then((result) => {
          if (active) setSkills(result)
        })
        .catch((cause: unknown) => {
          if (active) setSkillsError(displayDatabaseError(cause))
        })
        .finally(() => {
          if (active) setIsSkillsLoading(false)
        })
    } else {
      setSkills([])
      setIsSkillsLoading(false)
    }

    return () => {
      active = false
    }
  }, [userId])

  const retryLoad = async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      setAssessments(await listActiveAssessments())
    } catch (cause) {
      setLoadError(displayDatabaseError(cause))
    } finally {
      setIsLoading(false)
    }
  }
  const retrySkills = async () => {
    if (!userId) return
    setIsSkillsLoading(true)
    setSkillsError(null)
    try {
      setSkills(await listSkills(userId))
    } catch (cause) {
      setSkillsError(displayDatabaseError(cause))
    } finally {
      setIsSkillsLoading(false)
    }
  }
  const visibleAssessments = assessments.filter((assessment) =>
    difficultyFilter === 'all' || assessment.difficulty === difficultyFilter,
  )
  const recommendations = recommendAssessments(visibleAssessments, skills).slice(0, 3)

  return (
    <PageContainer className="py-8 sm:py-12">
      <PageHeading
        title="Practical assessments"
        description="Get practical assessments matched to your skills, or explore all published tasks. Each rubric is fixed; results and personalized feedback are saved to your account."
      />
      <SkillAssessmentCreator />
      <AIQuizSection />
      {isLoading ? (
        <LoadingState label="Loading active assessments..." />
      ) : loadError ? (
        <div className="space-y-4">
          <ErrorState>{loadError}</ErrorState>
          <Button variant="secondary" onClick={retryLoad}>Try loading assessments again</Button>
        </div>
      ) : assessments.length === 0 ? (
        <EmptyState title="No active assessments are available">
          <p>Active assessment definitions will appear here when they are published.</p>
        </EmptyState>
      ) : (
        <>
          <div className="mb-6 max-w-xs">
            <SelectField
              label="Difficulty"
              value={difficultyFilter}
              onChange={(event) => setDifficultyFilter(event.target.value as 'all' | Assessment['difficulty'])}
            >
              <option value="all">All difficulties</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </SelectField>
          </div>
          <section aria-labelledby="assessment-recommendations-title">
            <div className="mb-4">
              <h2 id="assessment-recommendations-title" className="text-xl font-bold text-navy">
                Recommended for your skills
              </h2>
              <p className="mt-1 text-sm leading-6 text-slatebody">
                Recommendations match your skill names, categories, and descriptions. Difficulty is used to prioritize a suitable level.
              </p>
            </div>
            {isSkillsLoading ? (
              <LoadingState label="Matching assessments to your skills..." />
            ) : skillsError ? (
              <div className="space-y-4">
                <ErrorState>Unable to load your skills for personalized recommendations: {skillsError}</ErrorState>
                <Button variant="secondary" onClick={retrySkills}>Try loading skills again</Button>
              </div>
            ) : skills.length === 0 ? (
              <EmptyState title="Add skills to get personalized recommendations">
                <p>
                  Add skills to your profile and we will match them to relevant practical assessments.{' '}
                  <Link to="/skills" className="font-semibold text-teal-700 underline">Add your skills</Link>
                </p>
              </EmptyState>
            ) : recommendations.length === 0 ? (
              <EmptyState title="No close matches at this difficulty">
                <p>Try another difficulty or add more skills to find a relevant assessment.</p>
              </EmptyState>
            ) : (
              <ul className="grid gap-5 lg:grid-cols-2">
                {recommendations.map(({ assessment, matchedSkills }, index) => (
                  <li key={assessment.id}>
                    <Card as="article" className="flex h-full flex-col p-5 shadow-card sm:p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="teal">{index === 0 ? 'Best match' : 'Recommended'}</Badge>
                        <Badge>{assessment.difficulty}</Badge>
                        <span className="text-xs font-semibold uppercase tracking-wide text-slatebody">
                          {assessment.category.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h3 className="mt-4 text-xl font-bold text-navy">{assessment.title}</h3>
                      <p className="mt-2 flex-1 text-sm leading-6 text-slatebody">{assessment.description}</p>
                      <p className="mt-4 text-xs leading-5 text-slatebody">
                        <span className="font-bold text-navy">Matched skills:</span>{' '}
                        {matchedSkills.join(', ')}
                      </p>
                      <p className="mt-2 text-xs leading-5 text-slatebody">
                        <span className="font-bold text-navy">Expected deliverable:</span>{' '}
                        {assessment.expected_deliverable}
                      </p>
                      <Link
                        to={`/assessments/${assessment.id}`}
                        className="mt-5 inline-flex min-h-11 items-center gap-2 self-start rounded-lg border border-navy/15 px-4 text-sm font-bold text-navy hover:border-teal/50 hover:text-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
                      >
                        Start recommended assessment
                        <ArrowRight size={17} aria-hidden="true" />
                      </Link>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <details className="mt-8 rounded-xl border border-stone bg-white p-5 shadow-card sm:p-6">
            <summary className="cursor-pointer font-bold text-navy">
              Browse all assessments ({visibleAssessments.length})
            </summary>
            {visibleAssessments.length === 0 ? (
              <p className="mt-4 text-sm text-slatebody">Choose another difficulty to see available assessments.</p>
            ) : (
              <ul className="mt-4 divide-y divide-stone">
                {visibleAssessments.map((assessment) => (
                  <li key={assessment.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div className="min-w-0">
                      <h3 className="font-bold text-navy">{assessment.title}</h3>
                      <p className="mt-1 text-sm text-slatebody">
                        {assessment.category.replace(/_/g, ' ')} · {assessment.difficulty}
                      </p>
                    </div>
                    <Link
                      to={`/assessments/${assessment.id}`}
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-bold text-navy hover:bg-warm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
                    >
                      View task
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </details>
        </>
      )}
      <p className="mt-7 text-sm leading-6 text-slatebody">
        An assessment is a structured exercise, not a certificate. Results are advisory and must not be presented as an official qualification.
      </p>
    </PageContainer>
  )
}
