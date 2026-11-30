import { LoaderCircle, Sparkles } from '../../components/ui/icons'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState, ErrorState, LoadingState } from '../../components/ui/Feedback'
import { SelectField } from '../../components/ui/SelectField'
import { useAuth } from '../auth/useAuth'
import { readAiPermissions } from '../ai/aiPermissions'
import { listSkills } from '../skills/skillsService'
import type { Skill } from '../skills/skillSchema'
import { generateSkillAssessment } from './assessmentsService'
import type { Assessment } from './assessmentSchema'

export function SkillAssessmentCreator() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const canCreateSkillAssessment = readAiPermissions(user?.user_metadata).assessmentCreationSkillContext
  const [skills, setSkills] = useState<Skill[]>([])
  const [selectedSkillId, setSelectedSkillId] = useState('')
  const [difficulty, setDifficulty] = useState<Assessment['difficulty']>('beginner')
  const [isLoading, setIsLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    if (!user) {
      setIsLoading(false)
      return
    }
    listSkills(user.id)
      .then((ownSkills) => {
        if (!active) return
        setSkills(ownSkills)
        if (ownSkills[0]) setSelectedSkillId(ownSkills[0].id)
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Your registered skills could not be loaded.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [user])

  const generate = async () => {
    if (!selectedSkillId || !canCreateSkillAssessment) return
    setError(null)
    setIsGenerating(true)
    try {
      const assessment = await generateSkillAssessment(selectedSkillId, difficulty)
      navigate(`/assessments/${assessment.id}`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The skill assessment could not be generated.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Card className="mb-8 p-5 shadow-card sm:p-6">
      <div className="flex items-center gap-2">
        <Sparkles size={19} className="text-coral" aria-hidden="true" />
        <h2 className="text-xl font-bold text-navy">Create a skill-based assessment</h2>
      </div>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slatebody">
        Generate a practical task and fixed scoring rubric for one of your registered skills. Complete it with a written submission and receive criterion-by-criterion feedback.
      </p>

      {error && <div className="mt-4"><ErrorState>{error}</ErrorState></div>}

      {isLoading ? (
        <div className="mt-5"><LoadingState label="Loading your registered skills..." /></div>
      ) : skills.length === 0 ? (
        <div className="mt-5">
          <EmptyState title="Add a skill before creating an assessment">
            <p>Your assessment will be based on a skill registered in your account.</p>
            <Link to="/skills" className="mt-3 inline-flex font-semibold text-teal-700 underline">Add a skill</Link>
          </EmptyState>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
          <SelectField
            label="Registered skill"
            value={selectedSkillId}
            onChange={(event) => setSelectedSkillId(event.target.value)}
            disabled={isGenerating}
          >
            {skills.map((skill) => (
              <option key={skill.id} value={skill.id}>
                {skill.name} · {skill.self_reported_level}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Assessment difficulty"
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value as Assessment['difficulty'])}
            disabled={isGenerating}
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </SelectField>
          <Button
            type="button"
            onClick={() => void generate()}
            disabled={!canCreateSkillAssessment || isGenerating || !selectedSkillId}
            className="lg:min-w-52"
          >
            {isGenerating
              ? <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
              : <Sparkles size={17} aria-hidden="true" />}
            {isGenerating ? 'Creating assessment…' : 'Create assessment'}
          </Button>
          <p className="text-xs leading-5 text-slatebody sm:col-span-2 lg:col-span-3">
            {canCreateSkillAssessment
              ? <>Your selected skill name, category, description, and self-reported level will be sent to the configured AI provider. Manage this permission in <Link to="/settings" className="font-semibold text-teal-700 underline">Privacy and permissions</Link>.</>
              : <>Enable <Link to="/settings" className="font-semibold text-teal-700 underline">Create skill-based assessments</Link> in Settings → Privacy and permissions to create a skill-based assessment.</>}
          </p>
        </div>
      )}
    </Card>
  )
}
