import type { ChangeEvent } from 'react'
import { Upload, UserRound } from '../../components/ui/icons'
import { Button } from '../../components/ui/Button'

type ProfilePhotoCardProps = {
  id: string
  avatarUrl: string | null
  hasAvatar: boolean
  isSaving: boolean
  error: string | null
  notice: string | null
  optional?: boolean
  description: string
  onUpload: (event: ChangeEvent<HTMLInputElement>) => void
  onRemove: () => void
}

export function ProfilePhotoCard({
  id,
  avatarUrl,
  hasAvatar,
  isSaving,
  error,
  notice,
  optional = false,
  description,
  onUpload,
  onRemove,
}: ProfilePhotoCardProps) {
  return (
    <section
      className="rounded-xl border border-stone bg-white p-4 shadow-card sm:p-5"
      aria-labelledby={`${id}-title`}
      aria-busy={isSaving}
    >
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-coral/10 text-coral">
          <UserRound size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 id={`${id}-title`} className="font-bold text-navy">
            Profile photo{optional && <span className="ml-1 font-normal text-slatebody">(optional)</span>}
          </h3>
          <p id={`${id}-help`} className="mt-1 text-sm leading-6 text-slatebody">{description}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-4 border-t border-stone pt-4 sm:flex-row sm:items-center">
        <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border border-stone bg-warm text-slatebody">
          {avatarUrl
            ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
            : <UserRound size={32} aria-hidden="true" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="profile-photo-card__actions">
            <label className="profile-photo-card__upload">
              <Upload size={16} aria-hidden="true" />
              <span>{isSaving ? 'Uploading...' : 'Choose photo'}</span>
              <input
                id={id}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={onUpload}
                disabled={isSaving}
                aria-label="Choose a profile photo"
                aria-describedby={`${id}-help${error ? ` ${id}-error` : ''}`}
              />
            </label>
            {hasAvatar && (
              <Button
                type="button"
                variant="secondary"
                onClick={onRemove}
                disabled={isSaving}
              >
                {isSaving ? 'Updating...' : 'Remove photo'}
              </Button>
            )}
          </div>
          {error && <p id={`${id}-error`} className="mt-2 text-sm text-error" role="alert">{error}</p>}
          {notice && <p className="mt-2 text-sm text-warning" role="status">{notice}</p>}
        </div>
      </div>
    </section>
  )
}
