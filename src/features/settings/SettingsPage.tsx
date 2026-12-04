import { z } from 'zod'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, KeyRound, LoaderCircle, LogOut, ShieldCheck, Sun, Trash2, UserRound } from '../../components/ui/icons'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ErrorState, LoadingState } from '../../components/ui/Feedback'
import { useNotification } from '../../components/ui/NotificationContext'
import { Input } from '../../components/ui/Input'
import { PageContainer } from '../../components/layout/PageContainer'
import { PageHeading } from '../../components/layout/PageHeading'
import { SelectField } from '../../components/ui/SelectField'
import { useTheme } from '../../components/ui/ThemeContext'
import { VisibilityToggle } from '../../components/ui/VisibilityToggle'
import { displayDatabaseError } from '../../lib/displayErrors'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../auth/useAuth'
import { ProfileDetails } from '../profile/ProfileDetails'
import { getProfile } from '../profile/profileService'
import { setPassportSharing } from '../passport/passportService'
import { readAiPermissions, saveAiPermissions, type AiPermissions } from '../ai/aiPermissions'

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.'),
  password: z.string().min(8, 'Use at least 8 characters.'),
  confirmation: z.string(),
}).refine((value) => value.password === value.confirmation, {
  path: ['confirmation'],
  message: 'The passwords do not match.',
})

type PasswordDraft = z.infer<typeof passwordSchema>
const emptyPassword = (): PasswordDraft => ({ currentPassword: '', password: '', confirmation: '' })

const deleteAccountSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.'),
  confirmation: z.string(),
}).superRefine((value, context) => {
  if (value.confirmation !== 'DELETE') {
    context.addIssue({
      code: 'custom',
      path: ['confirmation'],
      message: 'Type DELETE to confirm account deletion.',
    })
  }
})

type DeleteAccountDraft = z.infer<typeof deleteAccountSchema>
const emptyDeleteAccount = (): DeleteAccountDraft => ({ currentPassword: '', confirmation: '' })

function SettingsCardHeading({ id, title, icon }: { id: string; title: string; icon: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-teal/10 text-teal">
        {icon}
      </span>
      <h2 id={id} className="text-lg font-bold text-navy">{title}</h2>
    </div>
  )
}

async function accountDeletionErrorMessage(error: unknown): Promise<string> {
  if (typeof error === 'object' && error !== null && 'context' in error && error.context instanceof Response) {
    try {
      const payload: unknown = await error.context.clone().json()
      if (typeof payload === 'object' && payload !== null && 'error' in payload && typeof payload.error === 'string') {
        return payload.error
      }
    } catch {
      return displayDatabaseError(error)
    }
  }
  return displayDatabaseError(error)
}

export function SettingsPage() {
  const { user, signOut } = useAuth()
  const { theme, setTheme } = useTheme()
  const notify = useNotification()
  const navigate = useNavigate()
  const [passwordDraft, setPasswordDraft] = useState<PasswordDraft>(emptyPassword())
  const [passwordErrors, setPasswordErrors] = useState<Partial<Record<keyof PasswordDraft, string>>>({})
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [isSavingPassword, setIsSavingPassword] = useState(false)
  const [isEditingPassword, setIsEditingPassword] = useState(false)
  const [deleteAccountDraft, setDeleteAccountDraft] = useState<DeleteAccountDraft>(emptyDeleteAccount())
  const [deleteAccountErrors, setDeleteAccountErrors] = useState<Partial<Record<keyof DeleteAccountDraft, string>>>({})
  const [deleteAccountError, setDeleteAccountError] = useState<string | null>(null)
  const [isDeletingAccount, setIsDeletingAccount] = useState(false)
  const [isConfirmingDeletion, setIsConfirmingDeletion] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [isPublic, setIsPublic] = useState<boolean | null>(null)
  const [isLoadingPrivacy, setIsLoadingPrivacy] = useState(true)
  const [isSavingPrivacy, setIsSavingPrivacy] = useState(false)
  const [privacyError, setPrivacyError] = useState<string | null>(null)
  const [aiPermissions, setAiPermissions] = useState<AiPermissions | null>(null)
  const [savingAiPermission, setSavingAiPermission] = useState<keyof AiPermissions | null>(null)
  const [aiPermissionError, setAiPermissionError] = useState<string | null>(null)
  const [signOutError, setSignOutError] = useState<string | null>(null)

  useEffect(() => {
    setAiPermissions(user ? readAiPermissions(user.user_metadata) : null)
  }, [user])

  const loadPrivacy = async () => {
    if (!user) return
    const profile = await getProfile(user.id)
    if (!profile) throw new Error('Your profile could not be found. Complete your profile before changing sharing settings.')
    setIsPublic(profile.is_public)
  }

  useEffect(() => {
    if (!user) return
    let active = true
    getProfile(user.id)
      .then((profile) => {
        if (!active) return
        if (!profile) {
          setPrivacyError('Your profile could not be found. Complete your profile before changing sharing settings.')
          return
        }
        setIsPublic(profile.is_public)
      })
      .catch((cause: unknown) => {
        if (active) setPrivacyError(displayDatabaseError(cause))
      })
      .finally(() => {
        if (active) setIsLoadingPrivacy(false)
      })
    return () => {
      active = false
    }
  }, [user])

  const retryPrivacy = async () => {
    setIsLoadingPrivacy(true)
    setPrivacyError(null)
    try {
      await loadPrivacy()
    } catch (cause) {
      setPrivacyError(displayDatabaseError(cause))
    } finally {
      setIsLoadingPrivacy(false)
    }
  }

  const handlePrivacyChange = async (nextValue: boolean) => {
    if (!user || isPublic === null) return
    setIsSavingPrivacy(true)
    setPrivacyError(null)
    try {
      const sharing = await setPassportSharing(user.id, nextValue)
      setIsPublic(sharing.is_public)
      notify(sharing.is_public
        ? 'Public sharing is on. Choose which evidence summaries to include from your Skills Passport.'
        : 'Public sharing is off. Your public passport link has been revoked.')
    } catch (cause) {
      setPrivacyError(displayDatabaseError(cause))
    } finally {
      setIsSavingPrivacy(false)
    }
  }

  const handleAiPermissionChange = async (permission: keyof AiPermissions, enabled: boolean) => {
    if (!aiPermissions) return
    const updatedPermissions = { ...aiPermissions, [permission]: enabled }
    setSavingAiPermission(permission)
    setAiPermissionError(null)
    try {
      await saveAiPermissions(updatedPermissions)
      setAiPermissions(updatedPermissions)
      notify('Your AI privacy preferences have been saved.')
    } catch (cause) {
      setAiPermissionError(displayDatabaseError(cause))
    } finally {
      setSavingAiPermission(null)
    }
  }

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPasswordError(null)
    setPasswordErrors({})
    const result = passwordSchema.safeParse(passwordDraft)
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = issue.path[0]
        if (key === 'currentPassword' || key === 'password' || key === 'confirmation') {
          setPasswordErrors((current) => ({ ...current, [key]: current[key] ?? issue.message }))
        }
      }
      return
    }
    if (!supabase) {
      setPasswordError('Account settings are unavailable because Supabase is not configured.')
      return
    }
    if (!user?.email) {
      setPasswordError('A sign-in email is required to confirm your current password.')
      return
    }
    setIsSavingPassword(true)
    try {
      const { error: currentPasswordError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: result.data.currentPassword,
      })
      if (currentPasswordError) {
        setPasswordError('Your current password is incorrect.')
        return
      }
      const { error } = await supabase.auth.updateUser({ password: result.data.password })
      if (error) throw error
      setPasswordDraft(emptyPassword())
      notify('Your password has been updated.')
      setIsEditingPassword(false)
    } catch (cause) {
      setPasswordError(displayDatabaseError(cause))
    } finally {
      setIsSavingPassword(false)
    }
  }

  const handleAccountDeletion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setDeleteAccountError(null)
    setDeleteAccountErrors({})
    const parsed = deleteAccountSchema.safeParse(deleteAccountDraft)
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if (key === 'currentPassword' || key === 'confirmation') {
          setDeleteAccountErrors((current) => ({ ...current, [key]: current[key] ?? issue.message }))
        }
      }
      return
    }
    if (!supabase || !user?.email) {
      setDeleteAccountError('Account deletion is unavailable because your sign-in details could not be verified.')
      return
    }

    setIsDeletingAccount(true)
    try {
      const { data: reauthenticated, error: reauthenticationError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: parsed.data.currentPassword,
      })
      if (reauthenticationError || reauthenticated.user?.id !== user.id) {
        setDeleteAccountError('Your current password is incorrect.')
        return
      }

      const { error } = await supabase.functions.invoke('delete-account', { body: {} })
      if (error) throw error

      notify('Your account and associated account data have been deleted.')
      const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' })
      if (signOutError) {
        setDeleteAccountError('Your account was deleted, but this browser could not clear its saved session. Close this tab and sign in again.')
        return
      }
      navigate('/login', { replace: true })
    } catch (cause) {
      setDeleteAccountError(await accountDeletionErrorMessage(cause))
    } finally {
      setIsDeletingAccount(false)
    }
  }

  const handleSignOut = async () => {
    setSignOutError(null)
    setIsSigningOut(true)
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (cause) {
      setSignOutError(displayDatabaseError(cause))
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <PageContainer className="max-w-4xl py-8 sm:py-12">
      <PageHeading
        title="Settings"
        description="Manage your appearance, account, password, and privacy permissions."
      />

      <div className="space-y-6">
        <Card as="section" aria-labelledby="appearance-settings-heading" className="p-5 sm:p-7">
          <SettingsCardHeading id="appearance-settings-heading" title="Appearance" icon={<Sun size={20} aria-hidden="true" />} />
          <p className="mt-3 text-sm leading-6 text-slatebody">
            Choose a theme for Joby AI. Auto follows your device appearance; new preferences default to light.
          </p>
          <div className="mt-5 max-w-sm">
            <SelectField
              label="Theme"
              name="theme"
              value={theme}
              onChange={(event) => {
                const nextTheme = event.target.value
                if (nextTheme === 'light' || nextTheme === 'dark' || nextTheme === 'auto') {
                  setTheme(nextTheme)
                }
              }}
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="auto">Auto (device setting)</option>
            </SelectField>
          </div>
        </Card>

        <Card as="section" aria-labelledby="profile-settings-heading" className="p-5 sm:p-7">
          <SettingsCardHeading id="profile-settings-heading" title="Profile details" icon={<UserRound size={20} aria-hidden="true" />} />
          <p className="mt-3 text-sm leading-6 text-slatebody">
            Your email is used to sign in. Profile details below remain private unless you choose to share them.
          </p>
          <p className="mt-4 break-all text-sm font-medium text-navy">{user?.email ?? 'No email address available'}</p>
          <div className="mt-6 border-t border-navy/10 pt-5">
            <ProfileDetails />
          </div>
        </Card>

        <Card as="section" aria-labelledby="password-settings-heading" className="p-5 sm:p-7">
          <SettingsCardHeading id="password-settings-heading" title="Password and account" icon={<KeyRound size={20} aria-hidden="true" />} />
          <p className="mt-3 text-sm leading-6 text-slatebody">
            Confirm your current password before choosing a new one. Use at least 8 characters.
          </p>
          {passwordError && <div className="mt-4"><ErrorState>{passwordError}</ErrorState></div>}
              {isEditingPassword ? (
                <form className="mt-5 max-w-xl space-y-4" onSubmit={handlePasswordSubmit} noValidate>
                  <div>
                    <Input
                      label="Current password"
                      name="current-password"
                      type="password"
                      autoComplete="current-password"
                      value={passwordDraft.currentPassword}
                      onChange={(event) => setPasswordDraft((current) => ({ ...current, currentPassword: event.target.value }))}
                      aria-invalid={Boolean(passwordErrors.currentPassword)}
                      aria-describedby={passwordErrors.currentPassword ? 'settings-current-password-error' : undefined}
                    />
                    {passwordErrors.currentPassword && <p id="settings-current-password-error" className="mt-1 text-sm text-error">{passwordErrors.currentPassword}</p>}
                  </div>
                  <div>
                    <Input
                      label="New password"
                      name="new-password"
                      type="password"
                      autoComplete="new-password"
                      value={passwordDraft.password}
                      onChange={(event) => setPasswordDraft((current) => ({ ...current, password: event.target.value }))}
                      aria-invalid={Boolean(passwordErrors.password)}
                      aria-describedby={passwordErrors.password ? 'settings-password-error' : undefined}
                    />
                    {passwordErrors.password && <p id="settings-password-error" className="mt-1 text-sm text-error">{passwordErrors.password}</p>}
                  </div>
                  <div>
                    <Input
                      label="Confirm new password"
                      name="confirm-new-password"
                      type="password"
                      autoComplete="new-password"
                      value={passwordDraft.confirmation}
                      onChange={(event) => setPasswordDraft((current) => ({ ...current, confirmation: event.target.value }))}
                      aria-invalid={Boolean(passwordErrors.confirmation)}
                      aria-describedby={passwordErrors.confirmation ? 'settings-confirmation-error' : undefined}
                    />
                    {passwordErrors.confirmation && <p id="settings-confirmation-error" className="mt-1 text-sm text-error">{passwordErrors.confirmation}</p>}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={isSavingPassword}
                      onClick={() => {
                        setPasswordDraft(emptyPassword())
                        setPasswordErrors({})
                        setPasswordError(null)
                        setIsEditingPassword(false)
                      }}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isSavingPassword}>
                      {isSavingPassword && <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />}
                      Update password
                    </Button>
                  </div>
                </form>
              ) : (
                <Button
                  className="mt-5"
                  variant="secondary"
                  onClick={() => {
                    setPasswordError(null)
                    setIsEditingPassword(true)
                  }}
                >
                  <KeyRound size={17} aria-hidden="true" />
                  Change password
                </Button>
              )}
        </Card>

        <Card as="section" aria-labelledby="privacy-settings-heading" className="p-5 sm:p-7">
          <SettingsCardHeading id="privacy-settings-heading" title="Privacy and permissions" icon={<ShieldCheck size={20} aria-hidden="true" />} />
          <div className="mt-3">
              <p className="text-sm leading-6 text-slatebody">
                Choose what Joby AI may use. These optional permissions can be changed at any time.
              </p>
              <div className="mt-4 divide-y divide-navy/10 rounded-lg border border-navy/10">
                {([
                  ['profileContext', 'Personalize Joby AI chat', 'Share your profile role, experience, and registered skills with the AI provider when you chat.'],
                  ['quizSkillContext', 'Generate skill-based AI quizzes', 'Share the selected skill name, category, and self-reported level with the AI provider to create quizzes.'],
                  ['assessmentCreationSkillContext', 'Create skill-based assessments', 'Share the selected skill name, category, description, and self-reported level with the AI provider to create a practical assessment.'],
                  ['assessmentSkillContext', 'Personalize assessment feedback', 'Let the assessment evaluator use your registered skills and self-reported levels when reviewing your submission.'],
                  ['publicUrlAnalysis', 'Analyze public web pages', 'Let Joby AI use the AI provider’s URL context to inspect public HTTPS pages you submit. Private, login-protected, and unsupported pages cannot be analyzed.'],
                ] as const).map(([permission, title, description]) => (
                  <div key={permission} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-semibold text-navy">{title}</p>
                      <p className="mt-1 text-sm leading-6 text-slatebody">{description}</p>
                    </div>
                    <VisibilityToggle
                      checked={aiPermissions?.[permission] ?? false}
                      busy={savingAiPermission !== null || aiPermissions === null}
                      label={title}
                      onChange={(enabled) => void handleAiPermissionChange(permission, enabled)}
                    />
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs leading-5 text-slatebody">
                Messages, assessment submissions, and page URLs are sent to the configured AI provider only when you use those features. Retrieved page content is treated as untrusted input.
              </p>
              {aiPermissionError && <div className="mt-4"><ErrorState>{aiPermissionError}</ErrorState></div>}
              {isLoadingPrivacy ? (
                <div className="mt-4"><LoadingState label="Loading your sharing settings..." /></div>
              ) : privacyError ? (
                <div className="mt-4 space-y-3">
                  <ErrorState>{privacyError}</ErrorState>
                  <Button variant="secondary" onClick={retryPrivacy}>Reload sharing settings</Button>
                </div>
              ) : isPublic !== null ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-navy/10 p-4">
                  <div>
                    <p className="font-semibold text-navy">{isPublic ? 'Your passport is public' : 'Your passport is private'}</p>
                    <p className="mt-1 text-sm leading-6 text-slatebody">
                      {isPublic
                        ? 'Anyone with the link can see approved profile details and public evidence summaries.'
                        : 'Only you can see your private passport preview.'}
                    </p>
                  </div>
                  <VisibilityToggle
                    checked={isPublic}
                    busy={isSavingPrivacy}
                    label="Public Skills Passport sharing"
                    onChange={handlePrivacyChange}
                  />
                </div>
              ) : null}
              {isPublic && !privacyError && (
                <Link to="/passport" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-teal-700 hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal">
                  <Eye size={16} aria-hidden="true" />
                  Choose what appears on your passport
                </Link>
              )}
              {isPublic === false && !privacyError && (
                <p className="mt-3 inline-flex items-center gap-2 text-sm text-slatebody">
                  <EyeOff size={16} aria-hidden="true" />
                  Public access is currently off.
                </p>
              )}
          </div>
        </Card>

        <Card as="section" aria-labelledby="deletion-heading" className="p-5 sm:p-7">
          <SettingsCardHeading id="deletion-heading" title="Delete account" icon={<Trash2 size={20} aria-hidden="true" />} />
          <p className="mt-3 text-sm leading-6 text-slatebody">
            Permanently delete your account, profile, skills, evidence files, and assessment records. This cannot be undone.
          </p>
          {deleteAccountError && <div className="mt-4"><ErrorState>{deleteAccountError}</ErrorState></div>}
          {isConfirmingDeletion ? (
            <form className="mt-5 max-w-xl space-y-4" onSubmit={handleAccountDeletion} noValidate>
              <div>
                <Input
                  label="Current password"
                  name="delete-current-password"
                  type="password"
                  autoComplete="current-password"
                  value={deleteAccountDraft.currentPassword}
                  onChange={(event) => setDeleteAccountDraft((current) => ({ ...current, currentPassword: event.target.value }))}
                  aria-invalid={Boolean(deleteAccountErrors.currentPassword)}
                  aria-describedby={deleteAccountErrors.currentPassword ? 'delete-current-password-error' : undefined}
                />
                {deleteAccountErrors.currentPassword && <p id="delete-current-password-error" className="mt-1 text-sm text-error">{deleteAccountErrors.currentPassword}</p>}
              </div>
              <div>
                <Input
                  label="Type DELETE to confirm"
                  name="delete-account-confirmation"
                  autoComplete="off"
                  value={deleteAccountDraft.confirmation}
                  onChange={(event) => setDeleteAccountDraft((current) => ({ ...current, confirmation: event.target.value }))}
                  aria-invalid={Boolean(deleteAccountErrors.confirmation)}
                  aria-describedby={deleteAccountErrors.confirmation ? 'delete-confirmation-error' : undefined}
                />
                {deleteAccountErrors.confirmation && <p id="delete-confirmation-error" className="mt-1 text-sm text-error">{deleteAccountErrors.confirmation}</p>}
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isDeletingAccount}
                  onClick={() => {
                    setDeleteAccountDraft(emptyDeleteAccount())
                    setDeleteAccountErrors({})
                    setDeleteAccountError(null)
                    setIsConfirmingDeletion(false)
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="secondary" className="border-red-300 text-red-700 hover:border-red-400 hover:bg-red-50" disabled={isDeletingAccount}>
                  {isDeletingAccount && <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />}
                  {isDeletingAccount ? 'Deleting account...' : 'Permanently delete account'}
                </Button>
              </div>
            </form>
          ) : (
            <Button
              className="mt-5 border-red-300 text-red-700 hover:border-red-400 hover:bg-red-50"
              variant="secondary"
              onClick={() => {
                setDeleteAccountError(null)
                setIsConfirmingDeletion(true)
              }}
            >
              <Trash2 size={17} aria-hidden="true" />
              Delete account
            </Button>
          )}
        </Card>

        <Card as="section" aria-labelledby="signout-heading" className="p-5 sm:p-7">
          <SettingsCardHeading id="signout-heading" title="Sign out" icon={<LogOut size={20} aria-hidden="true" />} />
          <p className="mt-3 text-sm leading-6 text-slatebody">End this session on this device.</p>
          {signOutError && <div className="mt-4"><ErrorState>{signOutError}</ErrorState></div>}
          <Button className="mt-4" variant="secondary" onClick={handleSignOut} disabled={isSigningOut}>
            {isSigningOut ? <LoaderCircle size={17} className="animate-spin" aria-hidden="true" /> : <LogOut size={17} aria-hidden="true" />}
            {isSigningOut ? 'Signing out...' : 'Sign out'}
          </Button>
        </Card>
      </div>
    </PageContainer>
  )
}