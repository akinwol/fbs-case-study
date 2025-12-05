/**
 * Get the expiry time for a token in a human-readable format
 * This is a client-safe utility with no server dependencies
 */
export function getTokenExpiryInfo(expiresAt: Date) {
  const now = new Date();
  const diffMs = expiresAt.getTime() - now.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 0) {
    return { expired: true, message: "This link has expired" };
  }

  if (diffMins < 60) {
    return {
      expired: false,
      message: `This link expires in ${diffMins} minute${diffMins !== 1 ? "s" : ""}`,
    };
  }

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) {
    return {
      expired: false,
      message: `This link expires in ${diffHours} hour${diffHours !== 1 ? "s" : ""}`,
    };
  }

  const diffDays = Math.floor(diffHours / 24);
  return {
    expired: false,
    message: `This link expires in ${diffDays} day${diffDays !== 1 ? "s" : ""}`,
  };
}
