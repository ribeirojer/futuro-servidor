export type EntitlementState = {
  expires_at: string | null
  revoked_at: string | null
} | null

export function isEntitlementActive(entitlement: EntitlementState) {
  if (!entitlement || entitlement.revoked_at) return false
  if (!entitlement.expires_at) return true

  return new Date(entitlement.expires_at).getTime() > Date.now()
}
