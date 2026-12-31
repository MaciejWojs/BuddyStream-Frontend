import { z } from 'zod'

/*
 * What the frontend uses from the answers of the backend, and nothing more, so a new field there breaks nothing here.
 * Rules for what a user types are in the schemas of the forms.
 */

export const userSummarySchema = z.object({
  id: z.string(),
  username: z.string(),
  avatar_key: z.string().nullable(),
  avatar_placeholder: z.string().nullable()
})

const thumbnailShape = { thumbnail_key: z.string().nullable(), thumbnail_placeholder: z.string().nullable() }

const channelSummarySchema = z.object({ owner: userSummarySchema, followers: z.number() })

const liveStreamSchema = z.object({
  ...channelSummarySchema.shape,
  ...thumbnailShape,
  id: z.string(),
  title: z.string(),
  description: z.string(),
  status: z.literal('live'),
  startedAt: z.string(),
  viewers: z.number()
})

const recordingSchema = z.object({
  ...channelSummarySchema.shape,
  ...thumbnailShape,
  id: z.string(),
  title: z.string(),
  description: z.string(),
  startedAt: z.string(),
  durationMs: z.number()
})

const ownStreamSchema = z.object({
  ...thumbnailShape,
  id: z.string(),
  title: z.string(),
  description: z.string(),
  status: z.enum(['ready', 'live', 'ended']),
  /** Present while it is live, also before it is public. */
  playbackUrl: z.string().nullable(),
  /** When it ends unless the owner publishes it first. */
  privateUntil: z.string().nullable(),
  publishedAt: z.string().nullable()
})

/** What is public at once, without the owner publishing it. */
const publishingSchema = z.object({ streams: z.boolean(), recordings: z.boolean() })

const accountSchema = userSummarySchema.extend({ email: z.string() })

const settingsSchema = z.object({
  chatLarge: z.boolean(),
  chatTimes: z.boolean(),
  /** `null` until the user chooses one. */
  language: z.enum(['en', 'pl']).nullable(),
  notifiesStreams: z.boolean()
})

// Only these are used to parse. A schema made from a compiled one is not compiled.
export const sessionSchema = z.compile(z.object({ accessToken: z.string() }))
export const userSchema = z.compile(accountSchema.extend({ settings: settingsSchema }))
/** After a change of the account, without the settings. */
export const changedAccountSchema = z.compile(accountSchema)
export const usersSchema = z.compile(userSummarySchema.array())
export const permissionsSchema = z.compile(z.string().array())
export const channelSummariesSchema = z.compile(channelSummarySchema.array())
export const liveStreamsSchema = z.compile(liveStreamSchema.array())
export const recordingsSchema = z.compile(recordingSchema.array())
export const ownRecordingsSchema = z.compile(
  recordingSchema
    .pick({ id: true, title: true, startedAt: true, thumbnail_key: true, thumbnail_placeholder: true })
    .extend({
      status: z.enum(['processing', 'ready', 'failed']),
      durationMs: z.number().nullable(),
      /** Until then only the owner sees it. */
      publishedAt: z.string().nullable()
    })
    .array()
)
export const createdChannelSchema = z.compile(z.object({ id: z.string() }))
export const ownChannelSchema = z.compile(
  z
    .object({
      id: z.string(),
      publishing: publishingSchema,
      /** Changes with the stream key. */
      updatedAt: z.string().nullable(),
      stream: ownStreamSchema.nullable()
    })
    .nullable()
)
export const channelIngestSchema = z.compile(z.object({ server: z.string(), streamKey: z.string() }))

export const channelPageSchema = z.compile(
  channelSummarySchema.extend({ recordings: recordingSchema.array(), stream: liveStreamSchema.nullable() })
)

export const searchResultsSchema = z.compile(
  z.object({
    channels: channelSummarySchema.array(),
    recordings: recordingSchema.array(),
    streams: liveStreamSchema.array()
  })
)

export const streamDetailsSchema = z.compile(
  z.object({
    ...channelSummarySchema.shape,
    ...thumbnailShape,
    id: z.string(),
    title: z.string(),
    description: z.string(),
    status: z.enum(['live', 'ended']),
    startedAt: z.string(),
    viewers: z.number(),
    playbackUrl: z.string().nullable()
  })
)

export const recordingDetailsSchema = z.compile(recordingSchema.extend({ playbackUrl: z.string() }))

export const streamMonthsSchema = z.compile(
  z.object({ month: z.string(), averageMs: z.number(), streams: z.number() }).array()
)

/** Data of the `statistics` event. `null` when there is no live stream. */
export const liveStatisticsSchema = z.compile(
  z
    .object({
      viewers: z.number(),
      /** Without the streamer. */
      chatters: z.number(),
      messagesPerMinute: z.number(),
      /** The last hour, minute by minute. */
      history: z.object({ minute: z.string(), viewers: z.number(), messages: z.number() }).array(),
      topChatters: z.object({ user: userSummarySchema, messages: z.number() }).array()
    })
    .nullable()
)

export const alertSoundSchema = z.compile(z.object({ sound_key: z.string().nullable() }))
export const alertsSchema = z.compile(
  z
    .object({
      kind: z.enum(['follow', 'moderator', 'ban']),
      enabled: z.boolean(),
      message: z.string(),
      image_key: z.string().nullable(),
      sound_key: z.string().nullable(),
      volume: z.number()
    })
    .array()
)

const queuedAlertSchema = z.object({ id: z.string(), kind: z.enum(['follow', 'moderator', 'ban']), nick: z.string() })

/** Also the data of the `alert_queue` event. */
export const alertQueueSchema = z.compile(
  z.object({ playing: queuedAlertSchema.nullable(), waiting: queuedAlertSchema.array() })
)

/** Data of the `image_processed` event. There is no image when it could not be read. */
export const imageProcessedSchema = z.compile(
  z.object({
    context: z.object({ kind: z.enum(['alert', 'avatar', 'thumbnail']), alert: z.string().optional() }),
    image: z.object({ key: z.string(), placeholder: z.string() }).nullable()
  })
)

const startedStreamSchema = z.object({
  streamId: z.string(),
  title: z.string(),
  startedAt: z.string(),
  owner: userSummarySchema
})

/** Data of the `stream_started` event. */
export const streamStartedSchema = z.compile(startedStreamSchema)

export const notificationsSchema = z.compile(startedStreamSchema.extend({ isRead: z.boolean() }).array())

export type UserNotification = z.output<typeof notificationsSchema>[number]
export type StartedStream = z.output<typeof streamStartedSchema>
export type UserSummary = z.output<typeof userSummarySchema>
export type User = z.output<typeof userSchema>
export type Account = z.output<typeof changedAccountSchema>
export type UserSettings = User['settings']
export type ChannelSummary = z.output<typeof channelSummarySchema>
export type LiveStream = z.output<typeof liveStreamSchema>
export type Recording = z.output<typeof recordingSchema>
export type OwnRecording = z.output<typeof ownRecordingsSchema>[number]
export type OwnChannel = NonNullable<z.output<typeof ownChannelSchema>>
export type Publishing = z.output<typeof publishingSchema>
export type ChannelIngest = z.output<typeof channelIngestSchema>
export type StreamDetails = z.output<typeof streamDetailsSchema>
export type RecordingDetails = z.output<typeof recordingDetailsSchema>
export type ProcessedImage = z.output<typeof imageProcessedSchema>
export type Alert = z.output<typeof alertsSchema>[number]
export type AlertQueue = z.output<typeof alertQueueSchema>
export type StreamMonth = z.output<typeof streamMonthsSchema>[number]
export type LiveStatistics = NonNullable<z.output<typeof liveStatisticsSchema>>
