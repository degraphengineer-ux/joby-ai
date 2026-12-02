import {
  ArrowRight,
  Award,
  ClipboardCheck,
  FileText,
  Sparkles,
  UserRound,
} from '../../components/ui/icons'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ErrorState, LoadingState } from '../../components/ui/Feedback'
import { StatCard } from '../../components/ui/StatCard'
import { PageContainer } from '../../components/layout/PageContainer'
import { PageHeading } from '../../components/layout/PageHeading'
import { displayDatabaseError } from '../../lib/displayErrors'
import { useAuth } from '../auth/useAuth'
import { getDashboardData, type DashboardActivity, type DashboardData } from './dashboardService'

function completionPercent(data: DashboardData) {
  const checks = [
    Boolean(data.profile?.display_name),
    Boolean(data.profile?.headline),
    Boolean(data.profile?.bio),
    Boolean(data.profile?.target_role),
    data.skillCount > 0,
  ]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}

function SegmentedBar({
  label,
  segments,
}: {
  label: string
  segments: { label: string; value: number; color: string }[]
}) {
  const total = segments.reduce((sum, segment) => sum + Math.max(0, segment.value), 0)

  return (
    <span
      className="dashboard-segmented-bar"
      role="img"
      aria-label={label}
    >
      {total === 0 ? (
        <span className="dashboard-segmented-bar__empty" />
      ) : segments.filter(({ value }) => value > 0).map((segment) => (
        <span
          key={segment.label}
          className="dashboard-segmented-bar__segment"
          style={{
            width: `${segment.value / total * 100}%`,
            backgroundColor: segment.color,
          }}
        />
      ))}
    </span>
  )
}

function ProfileProgressBar({ value }: { value: number }) {
  return (
    <span
      className="dashboard-profile-progress"
      role="img"
      aria-label={`Profile ${value} percent complete`}
    >
      <span className="dashboard-profile-progress__track">
        <span className="dashboard-profile-progress__fill" style={{ width: `${value}%` }} />
      </span>
      <span className="dashboard-profile-progress__value">{value}%</span>
    </span>
  )
}

function AssessmentScoreChart({ values }: { values: number[] }) {
  const max = Math.max(...values, 0)
  const accessibleValues = values.length ? values.join(', ') : 'no completed scores yet'
  return (
    <div
      className="dashboard-score-chart"
      role="img"
      aria-label={`Recent completed assessment scores: ${accessibleValues}`}
    >
      {(values.length ? values : [0, 0, 0, 0]).map((value, index) => (
        <span
          key={`${index}-${value}`}
          className="dashboard-score-chart__bar"
          style={{ height: `${max ? Math.max(12, value / max * 100) : 12}%` }}
          title={values.length ? `Score ${value}` : 'No score yet'}
        />
      ))}
    </div>
  )
}

const activityIcons = {
  profile: UserRound,
  skill: Sparkles,
  evidence: FileText,
  assessment: ClipboardCheck,
}

function ActivityRow({ activity }: { activity: DashboardActivity }) {
  const Icon = activityIcons[activity.type]
  return (
    <li>
      <Link to={activity.href} className="dashboard-activity-row">
        <span className="dashboard-activity-row__icon">
          <Icon size={17} aria-hidden="true" />
        </span>
        <span className="dashboard-activity-row__copy">
          <span className="dashboard-activity-row__title">{activity.label}</span>
          <span className="dashboard-activity-row__detail">{activity.detail}</span>
          <time className="dashboard-activity-row__date" dateTime={activity.createdAt}>
            {new Date(activity.createdAt).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </time>
        </span>
        <ArrowRight className="dashboard-activity-row__arrow" size={16} aria-hidden="true" />
      </Link>
    </li>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState<DashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    let active = true
    getDashboardData(user.id)
      .then((result) => {
        if (active) setData(result)
      })
      .catch((cause: unknown) => {
        if (active) setError(displayDatabaseError(cause))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [user])

  const firstName = data?.profile?.display_name.trim().split(/\s+/)[0]
  return (
    <PageContainer className="pt-8 pb-32 sm:pt-12 sm:pb-36">
      <PageHeading
        title={firstName ? `Welcome, ${firstName}` : 'Your dashboard'}
        description="A clear view of your skills and practical progress."
      />
      {error && <div className="mb-6"><ErrorState>{error}</ErrorState></div>}
      {isLoading ? (
        <LoadingState label="Loading your dashboard from your account..." />
      ) : data ? (
        <>
          <section aria-label="Your profile progress" className="mb-7">
            <Card className="flex flex-col gap-5 p-5 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-navy">Profile progress</h2>
                  <Badge tone="teal">{completionPercent(data)}% complete</Badge>
                </div>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slatebody">
                  Add a headline, short bio, target role and at least one skill to give your profile helpful context.
                </p>
              </div>
              <Link to="/onboarding" className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-navy/15 px-4 text-sm font-semibold text-navy hover:border-teal/50 hover:text-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal">
                Edit profile
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </Card>
          </section>

          <section aria-label="Account totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Skills"
              value={data.skillCount}
              href="/skills"
              icon={<Sparkles size={19} aria-hidden="true" />}
              visualization={(
                <SegmentedBar
                  label="Recent skills by self-reported level"
                  segments={[
                    { label: 'Beginner', value: data.recentSkillLevels.beginner, color: '#b8aaa0' },
                    { label: 'Intermediate', value: data.recentSkillLevels.intermediate, color: '#2f4d75' },
                    { label: 'Advanced', value: data.recentSkillLevels.advanced, color: '#f95c4b' },
                    { label: 'Expert', value: data.recentSkillLevels.expert, color: '#39784d' },
                    { label: 'Unsure', value: data.recentSkillLevels.unsure, color: '#c9c4bd' },
                  ]}
                />
              )}
            />
            <StatCard
              label="Evidence items"
              value={data.evidenceCount}
              href="/evidence"
              icon={<FileText size={19} aria-hidden="true" />}
              visualization={(
                <SegmentedBar
                  label="Recent evidence by visibility"
                  segments={[
                    { label: 'Private', value: data.recentEvidenceVisibility.private, color: '#b8aaa0' },
                    { label: 'Public', value: data.recentEvidenceVisibility.public, color: '#2f4d75' },
                  ]}
                />
              )}
            />
            <StatCard
              label="Completed assessments"
              value={data.completedAssessmentCount}
              href="/assessments"
              icon={<Award size={19} aria-hidden="true" />}
              visualization={<AssessmentScoreChart values={data.recentAssessmentScores} />}
            />
            <StatCard
              label="Profile completion"
              value={`${completionPercent(data)}%`}
              href="/onboarding"
              icon={<UserRound size={19} aria-hidden="true" />}
              visualization={(
                <ProfileProgressBar value={completionPercent(data)} />
              )}
            />
          </section>

          <section aria-labelledby="recent-activity-heading" className="mt-7">
            <Card className="overflow-hidden p-0">
              <h2 id="recent-activity-heading" className="border-b border-navy/10 px-6 py-5 text-lg font-bold text-navy">
                Recent activity
              </h2>
              {data.activities.length ? (
                <ul className="divide-y divide-navy/10">
                  {data.activities.map((activity) => (
                    <ActivityRow key={activity.id} activity={activity} />
                  ))}
                </ul>
              ) : (
                <p className="px-6 py-8 text-sm text-slatebody">
                  As you add skills and start assessments, your latest updates will show up here.
                </p>
              )}
            </Card>
          </section>

          <nav className="dashboard-quick-nav" aria-label="Quick actions">
            <Link to="/skills" className="dashboard-quick-nav__link">
              <Sparkles size={17} aria-hidden="true" />
              <span>Add skill</span>
            </Link>
            <Link to="/assessments" className="dashboard-quick-nav__link">
              <Award size={17} aria-hidden="true" />
              <span>Assessments</span>
            </Link>
            <Link to="/evidence" className="dashboard-quick-nav__link">
              <FileText size={17} aria-hidden="true" />
              <span>Add evidence</span>
            </Link>
          </nav>
        </>
      ) : (
        <Card className="p-6">
          <h2 className="font-bold text-navy">Your dashboard could not be loaded.</h2>
          <p className="mt-2 text-sm leading-6 text-slatebody">
            {error ?? 'Please refresh the page to try again.'}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button onClick={() => window.location.reload()}>Reload dashboard</Button>
            <Link to="/onboarding" className="inline-flex min-h-10 items-center text-sm font-semibold text-teal-700 hover:text-navy">
              Continue profile setup
            </Link>
          </div>
        </Card>
      )}
    </PageContainer>
  )
}
