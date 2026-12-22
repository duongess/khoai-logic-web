const voterIdKey = "khoai_logic_voter_id";
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function getOrCreateVoterId(): string | null {
  if (typeof window === "undefined") return null;

  try {
    const existing = window.localStorage.getItem(voterIdKey);
    if (existing && uuidPattern.test(existing)) return existing;

    const voterId = window.crypto.randomUUID();
    window.localStorage.setItem(voterIdKey, voterId);
    return voterId;
  } catch {
    // Voting stays unavailable when browser storage or UUID generation is blocked.
    return null;
  }
}
