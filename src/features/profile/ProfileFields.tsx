import type { Dispatch, SetStateAction } from 'react'
import { Input } from '../../components/ui/Input'
import { socialLinkFields, type ProfileFieldErrors, type ProfileInput } from './profileSchema'

export function ProfileFields({
  value,
  onChange,
  errors,
}: {
  value: ProfileInput
  onChange: Dispatch<SetStateAction<ProfileInput>>
  errors: ProfileFieldErrors
}) {
  const updateText = (key: keyof ProfileInput, next: string) => {
    onChange((current) => ({ ...current, [key]: next }))
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div>
        <Input
          label="Display name"
          name="display_name"
          autoComplete="name"
          maxLength={80}
          required
          value={value.display_name}
          onChange={(event) => updateText('display_name', event.target.value)}
          aria-invalid={Boolean(errors.display_name)}
          aria-describedby={errors.display_name ? 'display-name-error' : undefined}
        />
        {errors.display_name && (
          <p id="display-name-error" className="mt-1 text-sm text-error">{errors.display_name}</p>
        )}
      </div>
      <div>
        <Input
          label="Professional headline"
          name="headline"
          placeholder="e.g. Frontend developer"
          maxLength={120}
          value={value.headline}
          onChange={(event) => updateText('headline', event.target.value)}
          aria-invalid={Boolean(errors.headline)}
          aria-describedby={errors.headline ? 'headline-error' : undefined}
        />
        {errors.headline && (
          <p id="headline-error" className="mt-1 text-sm text-error">{errors.headline}</p>
        )}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="bio" className="block text-sm font-semibold text-navy">Short bio</label>
        <textarea
          id="bio"
          name="bio"
          rows={4}
          maxLength={500}
          value={value.bio}
          onChange={(event) => updateText('bio', event.target.value)}
          placeholder="A few sentences about the work you enjoy and the skills you bring."
          aria-invalid={Boolean(errors.bio)}
          aria-describedby={errors.bio ? 'bio-error' : undefined}
          className="mt-2 w-full rounded-lg border border-navy/15 bg-white px-3.5 py-3 text-base text-navy outline-none placeholder:text-slatebody/60 focus:border-teal focus:ring-4 focus:ring-teal/10"
        />
        {errors.bio && <p id="bio-error" className="mt-1 text-sm text-error">{errors.bio}</p>}
      </div>
      <div>
        <Input
          label="Location (optional)"
          name="location"
          autoComplete="address-level2"
          placeholder="City or region"
          maxLength={80}
          value={value.location}
          onChange={(event) => updateText('location', event.target.value)}
          aria-invalid={Boolean(errors.location)}
          aria-describedby={errors.location ? 'location-error' : undefined}
        />
        {errors.location && (
          <p id="location-error" className="mt-1 text-sm text-error">{errors.location}</p>
        )}
      </div>
      <div>
        <Input
          label="Target role"
          name="target_role"
          placeholder="e.g. UX designer"
          maxLength={120}
          value={value.target_role}
          onChange={(event) => updateText('target_role', event.target.value)}
          aria-invalid={Boolean(errors.target_role)}
          aria-describedby={errors.target_role ? 'target-role-error' : undefined}
        />
        {errors.target_role && (
          <p id="target-role-error" className="mt-1 text-sm text-error">{errors.target_role}</p>
        )}
      </div>
      <div>
        <Input
          label="Public contact email (optional)"
          name="contact_email"
          type="email"
          autoComplete="email"
          maxLength={254}
          value={value.contact_email}
          onChange={(event) => updateText('contact_email', event.target.value)}
          aria-invalid={Boolean(errors.contact_email)}
          aria-describedby={errors.contact_email ? 'contact-email-error' : undefined}
        />
        {errors.contact_email && <p id="contact-email-error" className="mt-1 text-sm text-error">{errors.contact_email}</p>}
      </div>
      <div>
        <Input
          label="Phone number (optional)"
          name="phone"
          type="tel"
          autoComplete="tel"
          maxLength={40}
          value={value.phone}
          onChange={(event) => updateText('phone', event.target.value)}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? 'phone-error' : undefined}
        />
        {errors.phone && <p id="phone-error" className="mt-1 text-sm text-error">{errors.phone}</p>}
      </div>
      <div>
        <Input
          label="Website (optional)"
          name="website"
          type="url"
          placeholder="https://example.com"
          maxLength={2048}
          value={value.website}
          onChange={(event) => updateText('website', event.target.value)}
          aria-invalid={Boolean(errors.website)}
          aria-describedby={errors.website ? 'website-error' : undefined}
        />
        {errors.website && <p id="website-error" className="mt-1 text-sm text-error">{errors.website}</p>}
      </div>
      <fieldset className="space-y-4 sm:col-span-2">
        <legend className="text-sm font-bold text-navy">Social media links</legend>
        <p className="text-sm text-slatebody">
          Add only the profiles you want to share. These links follow the public contact setting below.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {socialLinkFields.map(({ key, label }) => (
            <div key={key}>
              <Input
                label={`${label} profile URL (optional)`}
                name={`social_links.${key}`}
                type="url"
                placeholder="https://"
                maxLength={2048}
                value={value.social_links[key]}
                onChange={(event) => onChange((current) => ({
                  ...current,
                  social_links: { ...current.social_links, [key]: event.target.value },
                }))}
                aria-invalid={Boolean(errors.social_links?.[key])}
                aria-describedby={errors.social_links?.[key] ? `social-${key}-error` : undefined}
              />
              {errors.social_links?.[key] && (
                <p id={`social-${key}-error`} className="mt-1 text-sm text-error">
                  {errors.social_links[key]}
                </p>
              )}
            </div>
          ))}
        </div>
      </fieldset>
      <div className="sm:col-span-2">
        <Input
          label="Address or service area (optional)"
          name="address"
          autoComplete="street-address"
          maxLength={200}
          value={value.address}
          onChange={(event) => updateText('address', event.target.value)}
          aria-invalid={Boolean(errors.address)}
          aria-describedby={errors.address ? 'address-error' : undefined}
        />
        {errors.address && <p id="address-error" className="mt-1 text-sm text-error">{errors.address}</p>}
      </div>
      <fieldset className="space-y-3 rounded-lg border border-navy/10 p-4 sm:col-span-2">
        <legend className="px-1 text-sm font-bold text-navy">Public passport visibility</legend>
        <p className="text-sm leading-6 text-slatebody">
          Contact details, social links, and your profile photo stay hidden unless you opt in here. Only add information you are comfortable sharing publicly.
        </p>
        <label className="flex items-start gap-2 text-sm text-navy">
          <input
            type="checkbox"
            checked={value.share_contact_details}
            onChange={(event) => onChange((current) => ({ ...current, share_contact_details: event.target.checked }))}
          />
          <span>Show my contact details, website, and social links on my public passport</span>
        </label>
        <label className="flex items-start gap-2 text-sm text-navy">
          <input
            type="checkbox"
            checked={value.share_avatar}
            onChange={(event) => onChange((current) => ({ ...current, share_avatar: event.target.checked }))}
          />
          <span>Show my profile photo on my public passport</span>
        </label>
      </fieldset>
      <div>
        <label htmlFor="years_experience" className="block text-sm font-semibold text-navy">
          Years of experience <span className="font-normal text-slatebody">(optional)</span>
        </label>
        <input
          id="years_experience"
          name="years_experience"
          type="number"
          min={0}
          max={80}
          step={0.5}
          value={value.years_experience ?? ''}
          onChange={(event) => {
            const raw = event.target.value
            onChange((current) => ({
              ...current,
              years_experience: raw === '' ? null : Number(raw),
            }))
          }}
          aria-invalid={Boolean(errors.years_experience)}
          aria-describedby={errors.years_experience ? 'years-error' : undefined}
          className="mt-2 min-h-11 w-full rounded-lg border border-navy/15 bg-white px-3.5 text-base text-navy outline-none focus:border-teal focus:ring-4 focus:ring-teal/10"
        />
        {errors.years_experience && (
          <p id="years-error" className="mt-1 text-sm text-error">{errors.years_experience}</p>
        )}
      </div>
    </div>
  )
}
