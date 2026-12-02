import { supabase } from '../../lib/supabase'
import type { User } from '@supabase/supabase-js'
import { parseSocialLinks, type Profile, type ProfileInput } from './profileSchema'

export const profileAvatarUpdatedEvent = 'joby-ai:profile-avatar-updated'

function notifyProfileAvatarUpdated() {
  window.dispatchEvent(new Event(profileAvatarUpdatedEvent))
}

function getClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add the project URL and publishable key.')
  }
  return supabase
}

export function initialProfileName(user: Pick<User, 'user_metadata' | 'email'>): string {
  const metadataName = user.user_metadata?.display_name
  if (typeof metadataName === 'string' && metadataName.trim()) {
    return metadataName.trim().slice(0, 80)
  }

  const emailName = user.email?.split('@')[0].replace(/[._-]+/g, ' ').trim()
  return emailName?.slice(0, 80) || 'Candidate'
}

export async function ensureProfileExists(userId: string, displayName: string): Promise<void> {
  const client = getClient()
  const { data, error } = await client
    .from('profiles')
    .select('id')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  if (data) return

  const { error: insertError } = await client
    .from('profiles')
    .upsert(
      { id: userId, display_name: displayName.trim().slice(0, 80) || 'Candidate' },
      { onConflict: 'id', ignoreDuplicates: true },
    )

  if (insertError) throw insertError
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await getClient()
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  if (!data) return null
  return { ...data, social_links: parseSocialLinks(data.social_links) } as Profile
}

export async function saveProfile(userId: string, input: ProfileInput): Promise<Profile> {
  const { data, error } = await getClient()
    .from('profiles')
    .upsert(
      {
        id: userId,
        ...input,
        headline: input.headline || null,
        bio: input.bio || null,
        location: input.location || null,
        target_role: input.target_role || null,
        contact_email: input.contact_email || null,
        phone: input.phone || null,
        website: input.website || null,
        address: input.address || null,
      },
      { onConflict: 'id' },
    )
    .select('*')
    .single()

  if (error) throw error
  return { ...data, social_links: parseSocialLinks(data.social_links) } as Profile
}

const avatarContentTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const maxAvatarSize = 5 * 1024 * 1024

export async function getProfileAvatarUrl(avatarPath: string | null): Promise<string | null> {
  if (!avatarPath) return null
  const { data, error } = await getClient().storage
    .from('profile-avatars')
    .createSignedUrl(avatarPath, 60 * 60)
  if (error) throw error
  return data.signedUrl
}

export async function uploadProfileAvatar(
  userId: string,
  file: File,
  previousPath: string | null,
): Promise<{ path: string; cleanupWarning: string | null }> {
  if (!avatarContentTypes.has(file.type)) {
    throw new Error('Choose a PNG, JPEG, or WebP profile image.')
  }
  if (file.size === 0 || file.size > maxAvatarSize) {
    throw new Error('Choose an image smaller than 5 MB.')
  }

  const client = getClient()
  const path = `${userId}/${crypto.randomUUID()}`
  const { error: uploadError } = await client.storage
    .from('profile-avatars')
    .upload(path, file, { cacheControl: '3600', contentType: file.type, upsert: false })

  if (uploadError) throw uploadError

  const { data, error: profileError } = await client
    .from('profiles')
    .update({ avatar_path: path })
    .eq('id', userId)
    .select('id')
    .maybeSingle()

  if (profileError || !data) {
    const { error: cleanupError } = await client.storage.from('profile-avatars').remove([path])
    if (profileError) {
      if (cleanupError) {
        throw new Error(`The profile image could not be saved, and its temporary upload could not be removed: ${cleanupError.message}`)
      }
      throw profileError
    }
    throw new Error('The profile image could not be saved to your account.')
  }

  notifyProfileAvatarUpdated()

  if (previousPath && previousPath !== path) {
    const { error: cleanupError } = await client.storage
      .from('profile-avatars')
      .remove([previousPath])
    if (cleanupError) {
      return {
        path,
        cleanupWarning: 'Your new profile image was saved, but the previous image could not be removed.',
      }
    }
  }

  return { path, cleanupWarning: null }
}

export async function removeProfileAvatar(userId: string, avatarPath: string): Promise<void> {
  const client = getClient()
  const { data, error: profileError } = await client
    .from('profiles')
    .update({ avatar_path: null })
    .eq('id', userId)
    .eq('avatar_path', avatarPath)
    .select('id')
    .maybeSingle()

  if (profileError) throw profileError
  if (!data) throw new Error('The profile image could not be removed from your account.')

  notifyProfileAvatarUpdated()

  const { error: storageError } = await client.storage.from('profile-avatars').remove([avatarPath])
  if (storageError) throw storageError
}
