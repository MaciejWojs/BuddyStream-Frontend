/* Sample data for screens that the backend has no endpoints for yet. The pictures are in public/mocks. */

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
const DAY = 24 * 60

const user = (username: string): UserSummary => ({
  id: `mock-${username}`,
  username,
  avatar_key: `/mocks/avatars/${username}`,
  avatar_placeholder: null
})

const marta = user('marta_gra')
const zosia = user('zosia_noca')
const garnek = user('pan_garnek')
const olek = user('olek_wyprawa')
const ada = user('synth_ada')
const nina = user('nina_rysuje')
const szach = user('szach_i_mat')
const wit = user('turbo_wit')
const kuba = user('kuba_dev')
const igor = user('igor_zero')
const lena = user('lena_ot_tak')

/** Who is signed in when the app runs with `bun run dev:mock`. */
export const mockUser: User = {
  ...user('maciek_na_zywo'),
  email: 'ty@example.com',
  createdAt: ago(90 * DAY),
  updatedAt: null
}

export const channels = [
  { owner: marta, followers: 12480 },
  { owner: zosia, followers: 20315 },
  { owner: garnek, followers: 8714 },
  { owner: olek, followers: 5290 },
  { owner: ada, followers: 4102 },
  { owner: nina, followers: 3877 },
  { owner: szach, followers: 2960 },
  { owner: wit, followers: 2214 },
  { owner: kuba, followers: 1893 },
  { owner: igor, followers: 1504 },
  { owner: lena, followers: 2 }
]

const followersOf = (owner: UserSummary) => channels.find(channel => channel.owner === owner)?.followers ?? 0

function stream(
  id: string,
  owner: UserSummary,
  title: string,
  picture: string | null,
  viewers: number,
  minutes: number,
  description: string
): StreamSummary {
  return {
    id,
    title,
    description,
    status: 'live',
    viewers,
    owner,
    thumbnail_key: picture && `/mocks/scenes/${picture}`,
    thumbnail_placeholder: null,
    startedAt: ago(minutes),
    followers: followersOf(owner)
  }
}

export const streams: StreamSummary[] = [
  stream(
    'noc-w-lesie',
    zosia,
    'Noc w lesie, dzień 14',
    'las',
    2117,
    205,
    'Czternasta noc pod namiotem. Pilnujemy ognia i słuchamy, co chodzi po krzakach.'
  ),
  stream(
    'ostatnia-przelecz',
    marta,
    'Ostatnia przełęcz bez mapy',
    'gory',
    1284,
    102,
    'Przechodzę całą grę bez mapy i bez podpowiedzi. Dziś ostatnia przełęcz przed finałem. Drogę wybieracie na czacie.'
  ),
  stream(
    'gulasz',
    garnek,
    'Gulasz na niedzielę, gotujemy razem',
    'kuchnia',
    1029,
    48,
    'Wołowina, papryka i dużo czasu. Listę zakupów znajdziecie na kanale.'
  ),
  stream(
    'sto-zyc',
    olek,
    'Sto żyć i ani jednego więcej',
    'platforma',
    876,
    131,
    'Zaczynam ze stu życiami. Kiedy się skończą, kończy się transmisja.'
  ),
  stream(
    'improwizacja',
    ada,
    'Improwizacja na starym syntezatorze',
    'muzyka',
    698,
    64,
    'Podajcie na czacie nastrój, a ja spróbuję go zagrać.'
  ),
  stream(
    'lis',
    nina,
    'Lis do książki dla dzieci, kolor',
    'rysunek',
    541,
    87,
    'Szkic już jest, dziś kładę kolor. Pytajcie o pędzle.'
  ),
  stream(
    'szachy',
    szach,
    'Partie z widzami, 5 minut na zegarze',
    'szachy',
    423,
    156,
    'Gram z każdym, kto się zgłosi. Po partii krótka analiza.'
  ),
  stream(
    'okrazenia',
    wit,
    'Dwanaście okrążeń przed zawodami',
    'wyscig',
    355,
    33,
    'Ostatni trening przed sobotą. Szukam dwóch dziesiątych sekundy.'
  ),
  stream(
    'kolejka',
    kuba,
    'Piszemy kolejkę zadań od zera',
    'kod',
    312,
    74,
    'Bez bibliotek, za to z testami. Dziś ponawianie zadań, które się nie udały.'
  ),
  // Not listed anywhere, shows what is left after a stream.
  {
    ...stream('koniec', lena, 'Pierwsza transmisja, sprawdzam dźwięk', null, 0, 30, 'Sprawdzam, czy mnie słychać.'),
    status: 'ended'
  }
]

function recording(
  id: string,
  owner: UserSummary,
  title: string,
  picture: string,
  duration: number,
  days: number,
  likes: number,
  description: string
): Recording {
  return {
    id,
    title,
    description,
    duration,
    likes,
    owner,
    thumbnail_key: `/mocks/scenes/${picture}`,
    thumbnail_placeholder: null,
    recordedAt: ago(days * DAY),
    followers: followersOf(owner)
  }
}

export const recordings: Recording[] = [
  recording(
    'pierscienie',
    igor,
    'Lot do pierścieni bez osłon',
    'kosmos',
    11321,
    1,
    188,
    'Cała droga do pierścieni z wyłączonymi osłonami.'
  ),
  recording(
    'schronisko',
    marta,
    'Schronisko pod granią',
    'gory',
    8048,
    2,
    214,
    'Nocleg w schronisku, naprawa liny i pierwsza próba wejścia na grań.'
  ),
  recording(
    'linia',
    nina,
    'Jak prowadzę linię, rozmowa z czatem',
    'rysunek',
    5840,
    3,
    97,
    'Wasze pytania o linię, nacisk i cierpliwość.'
  ),
  recording(
    'testy',
    kuba,
    'Testy bez atrap, odcinek 6',
    'kod',
    6723,
    4,
    61,
    'Prawdziwa baza w testach i dlaczego to wcale nie jest wolne.'
  ),
  recording(
    'ognisko',
    marta,
    'Noc przy ognisku, wyzwanie widzów',
    'las',
    6513,
    5,
    143,
    'Widzowie wybierają, czego nie wolno mi zabrać.'
  ),
  recording(
    'most',
    marta,
    'Ile wytrzyma ten most?',
    'platforma',
    9065,
    7,
    120,
    'Budujemy most i sprawdzamy go po swojemu.'
  ),
  recording('wyscigi', marta, 'Odpoczynek od gór: wyścigi', 'wyscig', 3949, 9, 58, 'Krótka przerwa od wspinaczki.'),
  recording('kosmos', marta, 'Pierwszy raz w kosmosie', 'kosmos', 12012, 14, 176, 'Nie wiem, co robię, ale lecę.')
]

export const following = [marta, zosia, ada, kuba, igor, lena]

export const moderators = [nina, kuba]

export const notifications: UserNotification[] = [
  ['ostatnia-przelecz', 2, false],
  ['noc-w-lesie', 18, false],
  ['improwizacja', 60, true],
  ['kolejka', 180, true]
].map(([id, minutes, read]) => ({
  id: `notification-${id}`,
  read: !!read,
  createdAt: ago(Number(minutes)),
  stream: streams.find(stream => stream.id === id)!
}))

/** Arrives while the app is open. */
export const lateNotification: Omit<UserNotification, 'createdAt'> = {
  id: 'notification-gulasz',
  read: false,
  stream: streams.find(({ id }) => id === 'gulasz')!
}

function message(author: UserSummary, body: string, minutes: number, rest: Partial<ChatMessage> = {}): ChatMessage {
  return {
    id: `message-${author.username}-${minutes}`,
    authorId: author.id,
    author,
    streamId: 'mock',
    body,
    createdAt: ago(minutes),
    ...rest
  }
}

export const chatMessages: ChatMessage[] = [
  message(wit, 'Ten skok był o włos', 9),
  message(lena, 'Wróć po ten plecak przy ognisku!', 8),
  message(kuba, 'Na mapie widać skrót po lewej, ale chyba prowadzi na urwisko', 8, { updatedAt: ago(7) }),
  message(ada, 'Muzyka w tej części jest świetna', 7),
  message(nina, 'Przypominam: bez spoilerów z finału', 6, { moderator: true }),
  message(szach, 'Trzy serca zostały, graj ostrożnie', 5),
  message(garnek, 'Zostaję do końca, gulasz i tak się dusi', 4),
  message(zosia, 'Spróbuj nocą, strażnik wtedy śpi', 3)
]

/** What the others write while somebody is watching. */
export const chatReplies = [
  { author: olek, body: 'Głosuję za trasą przez grań' },
  { author: wit, body: 'Lewą stroną, szybko!' },
  { author: lena, body: 'Dopiero wchodzę, co mnie ominęło?' },
  { author: ada, body: 'haha nie wierzę' },
  { author: szach, body: 'To był dobry ruch' },
  { author: garnek, body: 'Pozdrowienia z kuchni' },
  { author: igor, body: 'Jeszcze raz, prawie się udało' }
]

const said = (author: UserSummary, at: number, body: string, rest: Partial<ChatMessage> = {}) =>
  message(author, body, 0, { id: `said-${at}`, at, ...rest })

/** The chat of a recording. `at` is the second it was written in. */
export const recordingMessages: ChatMessage[] = [
  said(lena, 12, 'Dzień dobry wszystkim'),
  said(wit, 45, 'Jestem pierwszy?'),
  said(zosia, 2882, 'Ta lina nie wytrzyma'),
  said(wit, 2900, 'Wytrzymała!'),
  said(lena, 3011, 'Kolory o świcie robią wrażenie'),
  said(nina, 3047, 'Narysuję to schronisko', { moderator: true }),
  said(garnek, 3090, 'Co oni gotują w tym kotle?'),
  said(kuba, 3135, 'Zapisz grę przed wyjściem na grań', { updatedAt: ago(0) }),
  said(marta, 3151, 'Zapisane, idziemy'),
  said(ada, 3190, 'Wiatr w słuchawkach brzmi prawdziwie'),
  said(szach, 3216, 'I od razu spadła')
]

export const OWN_STREAM_ID = 'wlasna'

/** What the signed-in user is broadcasting. */
export const createOwnStream = (owner: UserSummary): StreamSummary => ({
  ...stream(
    OWN_STREAM_ID,
    owner,
    'Pierwszy lot przez pas asteroid',
    'kosmos_ty',
    164,
    102,
    'Pierwszy raz lecę przez pas asteroid. Trasę wybieracie na czacie, ja pilnuję tarcz.'
  ),
  followers: 0
})
