import { describe, expect, it } from 'vitest'
import { publicPassportSchema } from '../../src/features/passport/passportSchema'
import { emptyProfile, profileSchema } from '../../src/features/profile/profileSchema'

describe('profile privacy defaults', () => {
  it('keeps public contact details and avatar sharing opt-in', () => {
    const profile = emptyProfile('Candidate')

    expect(profile.share_contact_details).toBe(false)
    expect(profile.share_avatar).toBe(false)
    expect(profile.social_links.github).toBe('')
    expect(profileSchema.safeParse({
      ...profile,
      website: 'javascript:alert(1)',
    }).success).toBe(false)
    expect(profileSchema.safeParse({
      ...profile,
      website: 'https://private:secret@example.com',
    }).success).toBe(false)
    expect(profileSchema.safeParse({
      ...profile,
      social_links: { ...profile.social_links, linkedin: 'javascript:alert(1)' },
    }).success).toBe(false)
    expect(profileSchema.safeParse({
      ...profile,
      social_links: { ...profile.social_links, linkedin: 'https://example.com/profile' },
    }).success).toBe(true)
  })

  it('defaults public contact details to hidden when not returned by the API', () => {
    const passport = publicPassportSchema.parse({
      display_name: 'Candidate',
      headline: null,
      bio: null,
      last_updated_at: '2026-01-01T00:00:00.000Z',
      skills: [],
      other_evidence: [],
      assessments: [],
    })

    expect(passport.contact_details).toEqual({
      email: null,
      phone: null,
      website: null,
      address: null,
      social_links: {
        linkedin: null,
        github: null,
        instagram: null,
        facebook: null,
        x: null,
        youtube: null,
        tiktok: null,
      },
    })
    expect(passport.avatar_url).toBeNull()
  })

  it('accepts only safe social-profile links in a public passport', () => {
    const passport = publicPassportSchema.safeParse({
      display_name: 'Candidate',
      headline: null,
      bio: null,
      contact_details: {
        email: null,
        phone: null,
        website: null,
        address: null,
        social_links: {
          linkedin: null,
          github: 'https://github.com/candidate',
          instagram: null,
          facebook: null,
          x: null,
          youtube: null,
          tiktok: null,
        },
      },
      last_updated_at: '2026-01-01T00:00:00.000Z',
      skills: [],
      other_evidence: [],
      assessments: [],
    })

    expect(passport.success).toBe(true)
    expect(publicPassportSchema.safeParse({
      display_name: 'Candidate',
      headline: null,
      bio: null,
      contact_details: {
        email: null,
        phone: null,
        website: null,
        address: null,
        social_links: {
          linkedin: null,
          github: 'javascript:alert(1)',
          instagram: null,
          facebook: null,
          x: null,
          youtube: null,
          tiktok: null,
        },
      },
      last_updated_at: '2026-01-01T00:00:00.000Z',
      skills: [],
      other_evidence: [],
      assessments: [],
    }).success).toBe(false)
  })
})
