import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const recentAuthSeconds = 5 * 60
const storageBuckets = ['evidence', 'profile-avatars']
const storagePageSize = 100

function respond(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function hasRecentAuthentication(accessToken: string): boolean {
  const payload = accessToken.split('.')[1]
  if (!payload) return false

  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const claims: unknown = JSON.parse(atob(padded))
    if (typeof claims !== 'object' || claims === null || !('auth_time' in claims)) return false

    const authTime = claims.auth_time
    if (typeof authTime !== 'number' || !Number.isInteger(authTime)) return false
    const age = Math.floor(Date.now() / 1000) - authTime
    return age >= 0 && age <= recentAuthSeconds
  } catch {
    return false
  }
}

async function listUserFiles(
  client: ReturnType<typeof createClient>,
  bucket: string,
  userId: string,
): Promise<{ paths: string[]; error: boolean }> {
  const paths: string[] = []
  const folders = [userId]

  while (folders.length) {
    const folder = folders.pop()
    if (!folder) continue
    let offset = 0

    while (true) {
      const { data, error } = await client.storage.from(bucket).list(folder, {
        limit: storagePageSize,
        offset,
      })
      if (error) return { paths: [], error: true }
      const entries = data ?? []

      for (const entry of entries) {
        const path = `${folder}/${entry.name}`
        if (entry.id === null) folders.push(path)
        else paths.push(path)
      }

      if (entries.length < storagePageSize) break
      offset += entries.length
    }
  }

  return { paths, error: false }
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (request.method !== 'POST') return respond(405, { error: 'Use POST to delete your account.' })

  const accessToken = request.headers.get('Authorization')?.match(/^Bearer\s+(.+)$/i)?.[1]
  if (!accessToken) return respond(401, { error: 'Sign in again before deleting your account.' })

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const publishableKey =
    Deno.env.get('SUPABASE_ANON_KEY') ??
    Deno.env.get('SUPABASE_PUBLISHABLE_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !publishableKey || !serviceRoleKey) {
    return respond(503, { error: 'Account deletion is not configured.' })
  }

  const userClient = createClient(supabaseUrl, publishableKey, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { data: userData, error: authError } = await userClient.auth.getUser(accessToken)
  if (authError || !userData.user) {
    return respond(401, { error: 'Your session is invalid or expired. Sign in again.' })
  }
  if (!hasRecentAuthentication(accessToken)) {
    return respond(401, { error: 'Confirm your password again before deleting your account.' })
  }

  const serviceClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  for (const bucket of storageBuckets) {
    const listing = await listUserFiles(serviceClient, bucket, userData.user.id)
    if (listing.error) {
      return respond(503, { error: 'Account files could not be prepared for deletion. Please try again.' })
    }

    for (let index = 0; index < listing.paths.length; index += 1000) {
      const { error } = await serviceClient.storage
        .from(bucket)
        .remove(listing.paths.slice(index, index + 1000))
      if (error) {
        return respond(503, { error: 'Account files could not be deleted. Please try again.' })
      }
    }
  }

  const { error: reviewDeleteError } = await serviceClient
    .from('review_records')
    .delete()
    .eq('reviewer_id', userData.user.id)
  if (reviewDeleteError) {
    return respond(503, { error: 'Account review records could not be deleted. Please try again.' })
  }

  const { error: verificationDeleteError } = await serviceClient
    .from('external_credential_verifications')
    .delete()
    .eq('verified_by', userData.user.id)
  if (verificationDeleteError) {
    return respond(503, { error: 'Account verification records could not be deleted. Please try again.' })
  }

  const { data: credentials, error: credentialsError } = await serviceClient
    .from('passport_credentials')
    .select('id')
    .eq('user_id', userData.user.id)
  if (credentialsError) {
    return respond(503, { error: 'Account credentials could not be prepared for deletion. Please try again.' })
  }
  const credentialIds = (credentials ?? []).map((credential) => credential.id)
  if (credentialIds.length) {
    const { error: credentialEventsError } = await serviceClient
      .from('credential_events')
      .delete()
      .in('credential_id', credentialIds)
    if (credentialEventsError) {
      return respond(503, { error: 'Account credential history could not be deleted. Please try again.' })
    }
  }

  const { error: deleteUserError } = await serviceClient.auth.admin.deleteUser(userData.user.id)
  if (deleteUserError) {
    return respond(503, { error: 'Your account could not be deleted. Please try again.' })
  }

  return respond(200, { success: true })
})
