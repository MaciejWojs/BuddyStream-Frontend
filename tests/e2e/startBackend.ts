import { type APIRequestContext, request } from '@playwright/test'
import { PostgreSqlContainer } from '@testcontainers/postgresql'
import { GenericContainer, Network, PullPolicy, type StartedTestContainer, Wait } from 'testcontainers'

import { apiBase, apiPort, appUrl, assetsBase, s3Port } from '../../playwright.config'
import { admin, owner, password, streamer } from './helpers'

/** The last release, or an image built from a branch of the backend. */
const { BACKEND_IMAGE } = process.env

/** Shown by Docker. The number lets a new run start before the containers of a broken one are gone. */
const containerName = (service: string) => `buddystream-e2e-${service}-${process.pid}`

/** Starts a backend with the services of the cluster, all of them empty. Playwright calls the returned function after the tests. */
export default async function startBackend() {
  const network = await new Network().start()
  const [database, valkey, s3] = await Promise.all([
    new PostgreSqlContainer('postgres:19-alpine')
      .withName(containerName('postgres'))
      .withNetwork(network)
      .withNetworkAliases('db')
      .start(),
    new GenericContainer('valkey/valkey:8.1')
      .withName(containerName('valkey'))
      .withNetwork(network)
      .withNetworkAliases('valkey')
      .withWaitStrategy(Wait.forLogMessage('Ready to accept connections'))
      .start(),
    // The S3 of the local cluster. It does not check credentials.
    new GenericContainer('floci/floci:2.6.0')
      .withName(containerName('s3'))
      .withNetwork(network)
      .withNetworkAliases('s3')
      .withExposedPorts({ container: 4566, host: s3Port })
      .start()
  ])
  const bucket = await fetch(assetsBase, { method: 'PUT' })
  if (!bucket.ok) throw new Error(await bucket.text())
  // As in the bucket from OpenTofu. Without it alerts have no sound.
  const cors = await fetch(`${assetsBase}?cors`, {
    method: 'PUT',
    body: '<CORSConfiguration><CORSRule><AllowedOrigin>*</AllowedOrigin><AllowedMethod>GET</AllowedMethod></CORSRule></CORSConfiguration>'
  })
  if (!cors.ok) throw new Error(await cors.text())

  const credentials = `${database.getUsername()}:${database.getPassword()}`
  const backend = await new GenericContainer(BACKEND_IMAGE ?? 'ghcr.io/maciejwojs/buddy-stream-backend:latest')
    .withName(containerName('backend'))
    .withPullPolicy(BACKEND_IMAGE ? PullPolicy.defaultPolicy() : PullPolicy.alwaysPull())
    .withNetwork(network)
    // Fixed, because Playwright starts the app before this function.
    .withExposedPorts({ container: 3000, host: apiPort })
    .withEnvironment({
      DATABASE_URL: `postgresql://${credentials}@db:5432/${database.getDatabase()}?sslmode=disable`,
      ACCESS_TOKEN_SECRET: 'only-for-the-tests',
      CLIENT_ORIGIN: appUrl,
      SEED_ENABLED: 'true',
      VALKEY_URL: 'redis://valkey:6379',
      ASSETS_URL: assetsBase,
      S3_ENDPOINT: 'http://s3:4566',
      S3_ACCESS_KEY_ID: 'test',
      S3_SECRET_ACCESS_KEY: 'test',
      S3_BUCKET: 'assets',
      S3_REGION: 'us-east-1'
    })
    .withWaitStrategy(Wait.forHttp('/api/v1/system/health/ready', 3000))
    .start()

  await run(backend, 'atlas migrate apply --dir file:///backend/atlas/migrations --url "$DATABASE_URL"')
  await run(backend, '/backend/app seed')

  await register(admin)
  for (const email of [owner, streamer]) await createStream(await register(email))
  // Only Amazon IVS can start a stream, and only the database can make the first administrator.
  await run(
    database,
    `psql --username="$POSTGRES_USER" --dbname="$POSTGRES_DB" --set=ON_ERROR_STOP=1 <<'SQL'
      update streams set status = 'live', started_at = now();
      insert into global_user_roles (user_id, global_role_id)
        select u.id, r.id from users u, global_roles r where u.email = '${admin}' and r.name = 'admin';
SQL`
  )

  return async () => {
    await backend.stop()
    await Promise.all([database.stop(), valkey.stop(), s3.stop()])
    await network.stop()
  }
}

async function run(container: StartedTestContainer, command: string) {
  const { exitCode, output } = await container.exec(['sh', '-ec', command])
  if (exitCode !== 0) throw new Error(output)
}

async function register(email: string) {
  const api = await request.newContext({ baseURL: `${apiBase}/` })
  const data = { email, password, username: email.split('@')[0] }
  await post(api, 'auth/register', data)
  await post(api, 'auth/login', data)
  return api
}

async function createStream(api: APIRequestContext) {
  const channel = await post(api, 'channels', {})
  await post(api, `channels/${channel.id}/streams`, { title: 'Poranna kawa', description: 'Rozmowy przy kawie' })
}

async function post(api: APIRequestContext, path: string, data: object) {
  const response = await api.post(path, { data })
  if (!response.ok()) throw new Error(`${path}: ${response.status()} ${await response.text()}`)
  return response.json()
}
