import { z } from 'zod'

export const socialLinkFields = [
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'github', label: 'GitHub' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'facebook', label: 'Facebook' },
  { key: 'x', label: 'X / Twitter' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'tiktok', label: 'TikTok' },
] as const

export type SocialLinkKey = typeof socialLinkFields[number]['key']
export type SocialLinks = Record<SocialLinkKey, string>

export const emptySocialLinks: SocialLinks = {
  linkedin: '',
  github: '',
  instagram: '',
  facebook: '',
  x: '',
  youtube: '',
  tiktok: '',
}

const publicUrlSchema = z.string().trim().max(2048).refine((value) => {
  if (!value) return true
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password
  } catch {
    return false
  }
}, 'Enter a valid HTTP or HTTPS URL without credentials.')

const socialLinksSchema = z.object({
  linkedin: publicUrlSchema,
  github: publicUrlSchema,
  instagram: publicUrlSchema,
  facebook: publicUrlSchema,
  x: publicUrlSchema,
  youtube: publicUrlSchema,
  tiktok: publicUrlSchema,
}).strict()

export function parseSocialLinks(value: unknown): SocialLinks {
  const parsed = socialLinksSchema.partial().parse(value ?? {})
  return { ...emptySocialLinks, ...parsed }
}

export const profileSchema = z.object({
  display_name: z.string().trim().min(1, 'Display name is required.').max(80),
  headline: z.string().trim().max(120, 'Headline must be 120 characters or fewer.'),
  bio: z.string().trim().max(500, 'Bio must be 500 characters or fewer.'),
  location: z.string().trim().max(80, 'Location must be 80 characters or fewer.'),
  target_role: z.string().trim().max(120, 'Target role must be 120 characters or fewer.'),
  contact_email: z.union([
    z.literal(''),
    z.string().trim().email('Enter a valid contact email address.').max(254),
  ]),
  phone: z.string().trim().max(40, 'Phone number must be 40 characters or fewer.'),
  website: publicUrlSchema,
  address: z.string().trim().max(200, 'Address must be 200 characters or fewer.'),
  social_links: socialLinksSchema,
  share_contact_details: z.boolean(),
  share_avatar: z.boolean(),
  years_experience: z
    .number()
    .min(0, 'Years of experience cannot be negative.')
    .max(80, 'Enter a value up to 80 years.')
    .nullable(),
})

export type ProfileInput = z.infer<typeof profileSchema>

export type ProfileFieldErrors = Partial<Record<Exclude<keyof ProfileInput, 'social_links'>, string>> & {
  social_links?: Partial<Record<SocialLinkKey, string>>
}

export type Profile = ProfileInput & {
  id: string
  avatar_path: string | null
  is_public: boolean
  public_slug: string | null
  created_at: string
  updated_at: string
}

export const emptyProfile = (displayName = ''): ProfileInput => ({
  display_name: displayName,
  headline: '',
  bio: '',
  location: '',
  target_role: '',
  contact_email: '',
  phone: '',
  website: '',
  address: '',
  social_links: { ...emptySocialLinks },
  share_contact_details: false,
  share_avatar: false,
  years_experience: null,
})
