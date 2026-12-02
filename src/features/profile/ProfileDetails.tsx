import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Check, LoaderCircle, Pencil, Save, UserRound, X } from '../../components/ui/icons'
import { Button } from '../../components/ui/Button'
import { ErrorState, LoadingState } from '../../components/ui/Feedback'
import { useNotification } from '../../components/ui/NotificationContext'
import { ProfileFields } from './ProfileFields'
import {
  emptyProfile,
  parseSocialLinks,
  profileSchema,
  socialLinkFields,
  type ProfileFieldErrors,
  type ProfileInput,
  type SocialLinkKey,
} from './profileSchema'
import {
  getProfile,
  getProfileAvatarUrl,
  removeProfileAvatar,
  saveProfile,
  uploadProfileAvatar,
} from './profileService'
import { displayDatabaseError } from '../../lib/displayErrors'
import { useAuth } from '../auth/useAuth'

function validationErrors(error: { issues: { path: PropertyKey[]; message: string }[] }): ProfileFieldErrors {
  const errors: ProfileFieldErrors = {}
  for (const issue of error.issues) {
    const field = issue.path[0]
    const socialField = issue.path[1]
    if (field === 'social_links' && typeof socialField === 'string' && socialField in emptyProfile().social_links) {
      errors.social_links ??= {}
      errors.social_links[socialField as SocialLinkKey] ??= issue.message
    } else if (typeof field === 'string' && field !== 'social_links' && field in emptyProfile()) {
      errors[field as Exclude<keyof ProfileInput, 'social_links'>] ??= issue.message
    }
  }
  return errors
}

function toProfileInput(profile: Awaited<ReturnType<typeof getProfile>>): ProfileInput {
  return {
    display_name: profile?.display_name ?? '',
    headline: profile?.headline ?? '',
    bio: profile?.bio ?? '',
    location: profile?.location ?? '',
    target_role: profile?.target_role ?? '',
    contact_email: profile?.contact_email ?? '',
    phone: profile?.phone ?? '',
    website: profile?.website ?? '',
    address: profile?.address ?? '',
    social_links: parseSocialLinks(profile?.social_links),
    share_contact_details: profile?.share_contact_details ?? false,
    share_avatar: profile?.share_avatar ?? false,
    years_experience: profile?.years_experience ?? null,
  }
}

const profileFields: { key: keyof Omit<ProfileInput, 'years_experience' | 'share_contact_details' | 'share_avatar' | 'social_links'>; label: string }[] = [
  { key: 'display_name', label: 'Display name' },
  { key: 'headline', label: 'Professional headline' },
  { key: 'bio', label: 'Short bio' },
  { key: 'location', label: 'Location' },
  { key: 'target_role', label: 'Target role' },
]

export function ProfileDetails() {
  const { user } = useAuth()
  const notify = useNotification()
  const [savedProfile, setSavedProfile] = useState<ProfileInput>(emptyProfile())
  const [draft, setDraft] = useState<ProfileInput>(emptyProfile())
  const [errors, setErrors] = useState<ProfileFieldErrors>({})
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [hasSavedProfile, setHasSavedProfile] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [avatarPath, setAvatarPath] = useState<string | null>(null)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [avatarError, setAvatarError] = useState<string | null>(null)
  const [avatarNotice, setAvatarNotice] = useState<string | null>(null)
  const [isSavingAvatar, setIsSavingAvatar] = useState(false)

  const loadProfile = async () => {
    if (!user) return
    setIsLoading(true)
    setLoadError(null)
    try {
      const profile = await getProfile(user.id)
      const values = toProfileInput(profile)
      const signedAvatarUrl = await getProfileAvatarUrl(profile?.avatar_path ?? null)
      setSavedProfile(values)
      setDraft(values)
      setAvatarPath(profile?.avatar_path ?? null)
      setAvatarUrl(signedAvatarUrl)
      setHasSavedProfile(profile !== null)
    } catch (cause) {
      setLoadError(displayDatabaseError(cause))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (!user) return
    let active = true
    getProfile(user.id)
      .then(async (profile) => {
        if (!active) return
        const values = toProfileInput(profile)
        const signedAvatarUrl = await getProfileAvatarUrl(profile?.avatar_path ?? null)
        if (!active) return
        setSavedProfile(values)
        setDraft(values)
        setAvatarPath(profile?.avatar_path ?? null)
        setAvatarUrl(signedAvatarUrl)
        setHasSavedProfile(profile !== null)
      })
      .catch((cause: unknown) => {
        if (active) setLoadError(displayDatabaseError(cause))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [user])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaveError(null)
    const result = profileSchema.safeParse(draft)
    if (!result.success) {
      setErrors(validationErrors(result.error))
      return
    }
    setErrors({})
    if (!user) return
    setIsSaving(true)
    try {
      const profile = await saveProfile(user.id, result.data)
      const values = toProfileInput(profile)
      setSavedProfile(values)
      setDraft(values)
      setHasSavedProfile(true)
      setIsEditing(false)
      notify('Your profile changes have been saved.')
    } catch (cause) {
      setSaveError(displayDatabaseError(cause))
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = () => {
    setDraft(savedProfile)
    setErrors({})
    setSaveError(null)
    setIsEditing(true)
  }

  const handleAvatarUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !user) return

    setAvatarError(null)
    setAvatarNotice(null)
    setIsSavingAvatar(true)
    try {
      const result = await uploadProfileAvatar(user.id, file, avatarPath)
      setAvatarPath(result.path)
      setAvatarUrl(await getProfileAvatarUrl(result.path))
      if (result.cleanupWarning) {
        setAvatarNotice(result.cleanupWarning)
      } else {
        notify('Your profile photo has been updated.')
      }
    } catch (cause) {
      setAvatarError(displayDatabaseError(cause))
    } finally {
      setIsSavingAvatar(false)
    }
  }

  const handleAvatarRemove = async () => {
    if (!user || !avatarPath) return
    setAvatarError(null)
    setAvatarNotice(null)
    setIsSavingAvatar(true)
    try {
      await removeProfileAvatar(user.id, avatarPath)
      setAvatarPath(null)
      setAvatarUrl(null)
      notify('Your profile photo has been removed.')
    } catch (cause) {
      setAvatarError(displayDatabaseError(cause))
    } finally {
      setIsSavingAvatar(false)
    }
  }

  const handleCancel = () => {
    setDraft(savedProfile)
    setErrors({})
    setSaveError(null)
    setIsEditing(false)
  }

  if (isLoading) return <LoadingState label="Loading your profile..." />
  if (loadError) {
    return (
      <div className="space-y-4">
        <ErrorState>{loadError}</ErrorState>
        <Button variant="secondary" onClick={loadProfile}>Try loading your profile again</Button>
      </div>
    )
  }

  if (isEditing) {
    return (
      <form onSubmit={handleSubmit} noValidate>
        {saveError && <div className="mb-5"><ErrorState>{saveError}</ErrorState></div>}
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border border-stone bg-warm text-teal-700">
            {avatarUrl
              ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
              : <UserRound size={32} aria-hidden="true" />}
          </span>
          <div className="min-w-0">
            <label htmlFor="profile-avatar-upload" className="block text-sm font-semibold text-navy">Profile photo</label>
            <input
              id="profile-avatar-upload"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => void handleAvatarUpload(event)}
              disabled={isSavingAvatar}
              className="mt-2 block w-full max-w-sm text-sm text-slatebody file:mr-3 file:rounded-md file:border-0 file:bg-warm file:px-3 file:py-2 file:font-semibold file:text-navy"
            />
            <p className="mt-1 text-xs text-slatebody">PNG, JPEG or WebP up to 5 MB. Public only when you opt in below.</p>
            {avatarPath && (
              <Button type="button" className="mt-2" variant="secondary" onClick={() => void handleAvatarRemove()} disabled={isSavingAvatar}>
                {isSavingAvatar ? 'Updating...' : 'Remove photo'}
              </Button>
            )}
            {avatarError && <p className="mt-2 text-sm text-error" role="alert">{avatarError}</p>}
            {avatarNotice && <p className="mt-2 text-sm text-warning" role="status">{avatarNotice}</p>}
          </div>
        </div>
        <ProfileFields value={draft} onChange={setDraft} errors={errors} />
        <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-navy/10 pt-5">
          <Button type="button" variant="secondary" onClick={handleCancel} disabled={isSaving}>
            <X size={17} aria-hidden="true" />
            Cancel
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving
              ? <LoaderCircle className="animate-spin" size={18} aria-hidden="true" />
              : <Save size={18} aria-hidden="true" />}
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    )
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border border-stone bg-warm text-teal-700">
          {avatarUrl
            ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
            : <UserRound size={32} aria-hidden="true" />}
        </span>
        <div className="min-w-0">
          <label htmlFor="profile-avatar-upload" className="block text-sm font-semibold text-navy">Profile photo</label>
          <input
            id="profile-avatar-upload"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => void handleAvatarUpload(event)}
            disabled={isSavingAvatar}
            className="mt-2 block w-full max-w-sm text-sm text-slatebody file:mr-3 file:rounded-md file:border-0 file:bg-warm file:px-3 file:py-2 file:font-semibold file:text-navy"
          />
          <p className="mt-1 text-xs text-slatebody">PNG, JPEG or WebP up to 5 MB. Public only when you opt in in Edit Profile.</p>
          {avatarPath && (
            <Button type="button" className="mt-2" variant="secondary" onClick={() => void handleAvatarRemove()} disabled={isSavingAvatar}>
              {isSavingAvatar ? 'Updating...' : 'Remove photo'}
            </Button>
          )}
          {avatarError && <p className="mt-2 text-sm text-error" role="alert">{avatarError}</p>}
          {avatarNotice && <p className="mt-2 text-sm text-warning" role="status">{avatarNotice}</p>}
        </div>
      </div>
      <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {profileFields.map(({ key, label }) => (
          <div key={key} className={key === 'bio' ? 'sm:col-span-2' : undefined}>
            <dt className="text-sm font-semibold text-slatebody">{label}</dt>
            <dd className="mt-1 whitespace-pre-wrap break-words text-base leading-7 text-navy">
              {savedProfile[key] || <span className="text-slatebody/70">Not provided</span>}
            </dd>
          </div>
        ))}
        <div>
          <dt className="text-sm font-semibold text-slatebody">Years of experience</dt>
          <dd className="mt-1 text-base leading-7 text-navy">
            {savedProfile.years_experience === null
              ? <span className="text-slatebody/70">Not provided</span>
              : `${savedProfile.years_experience} ${savedProfile.years_experience === 1 ? 'year' : 'years'}`}
          </dd>
        </div>
        {[
          {
            label: 'Public contact email',
            value: savedProfile.contact_email,
            href: savedProfile.contact_email ? `mailto:${savedProfile.contact_email}` : null,
          },
          {
            label: 'Phone number',
            value: savedProfile.phone,
            href: savedProfile.phone ? `tel:${savedProfile.phone}` : null,
          },
          {
            label: 'Website',
            value: savedProfile.website,
            href: savedProfile.website || null,
          },
          { label: 'Address or service area', value: savedProfile.address, href: null },
        ].map(({ label, value, href }) => (
          <div key={label}>
            <dt className="text-sm font-semibold text-slatebody">{label}</dt>
            <dd className="mt-1 break-words text-base leading-7 text-navy">
              {value
                ? href
                  ? <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener noreferrer' : undefined} className="font-semibold text-teal-700 hover:text-navy">{value}</a>
                  : value
                : <span className="text-slatebody/70">Not provided</span>}
            </dd>
          </div>
        ))}
        <div className="sm:col-span-2">
          <dt className="text-sm font-semibold text-slatebody">Social media links</dt>
          <dd className="mt-1 flex flex-wrap gap-x-5 gap-y-2 text-base leading-7">
            {socialLinkFields.some(({ key }) => savedProfile.social_links[key]) ? (
              socialLinkFields.filter(({ key }) => savedProfile.social_links[key]).map(({ key, label }) => (
                <a
                  key={key}
                  href={savedProfile.social_links[key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-teal-700 hover:text-navy"
                >
                  {label}
                </a>
              ))
            ) : <span className="text-slatebody/70">Not provided</span>}
          </dd>
        </div>
      </dl>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-navy/10 pt-4">
        {hasSavedProfile ? (
          <p className="inline-flex items-center gap-1.5 text-sm text-slatebody" role="status">
            <Check size={16} className="text-teal" aria-hidden="true" />
            Saved profile
          </p>
        ) : <span aria-hidden="true" />}
        <Button variant="secondary" onClick={handleEdit}>
          <Pencil size={16} aria-hidden="true" />
          Edit Profile
        </Button>
      </div>
    </div>
  )
}
