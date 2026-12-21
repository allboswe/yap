const cooldowns = new Map<string, number>();

export function checkCooldown(command: string, userId: string, seconds: number): number | null {
  if (seconds <= 0) {
    return null;
  }

  const key = `${command}:${userId}`;
  const now = Date.now();
  const expiresAt = cooldowns.get(key);

  if (expiresAt !== undefined && now < expiresAt) {
    return expiresAt;
  }

  const duration = seconds * 1_000;
  const expiration = now + duration;

  cooldowns.set(key, expiration);

  setTimeout(() => {
    if (cooldowns.get(key) === expiration) {
      cooldowns.delete(key);
    }
  }, duration).unref();

  return null;
}
