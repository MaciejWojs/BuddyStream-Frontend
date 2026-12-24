const apiBase = process.env.NUXT_PUBLIC_API_BASE ?? 'http://localhost:3000/api/v1'

export default async function requireBackend() {
  const response = await fetch(`${apiBase}/system/health/ready`).catch(() => null)
  if (!response?.ok) throw new Error(`The backend does not answer at ${apiBase}. Start it before the tests.`)
}
