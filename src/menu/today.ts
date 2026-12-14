export function dayKey(now: number) {
  return Math.floor((now + 8 * 3600000) / 86400000)
}
export function daily<T>(pool: T[], now: number): T | undefined {
  return pool.length ? pool[dayKey(now) % pool.length] : undefined
}
export function another<T>(pool: T[], current: T | undefined, rng = Math.random): T | undefined {
  const rest = pool.filter((x) => x !== current)
  return rest.length ? rest[Math.floor(rng() * rest.length)] : pool[0]
}
