// Pixel-art sprites drawn in code from 16x16 string-grid maps (no image assets).
// Every sprite is rendered to a small canvas and cached as a data URL.
// Palette characters are shared across all sprites.
import { DEFAULT_CHARACTER, isCharacterId, type CharacterId } from './characters';

export const PALETTE: Record<string, string | null> = {
  '.': null,
  k: '#0d0d0d',
  K: '#3a3a3a',
  w: '#ffffff',
  W: '#f4f1e6',
  m: '#b9c2bc',
  M: '#6f7a74',
  s: '#f2c18b',
  d: '#c98a55',
  h: '#2a1a12',
  H: '#5a3a22',
  r: '#ff4d5e',
  R: '#b3261e',
  p: '#ff7ad9',
  P: '#b23cff',
  v: '#8f5bff',
  V: '#4a1f7a',
  b: '#4f7cff',
  B: '#243a8f',
  c: '#7fe3ff',
  C: '#2a9bb8',
  g: '#3ddc84',
  G: '#1f6b42',
  y: '#ffd84d',
  Y: '#ff9f1c',
  o: '#ff7a1a',
  e: '#16351f',
  E: '#9bbc0f',
  L: '#1d2a33',
  l: '#3b5566',
  a: '#ff6b8a',
  A: '#ffb347',
};

export type SpriteFrame = string[];

/** Replaces `text` at column `col` in row `row`, keeping the row width intact. */
function put(rows: SpriteFrame, row: number, col: number, text: string): SpriteFrame {
  const out = rows.slice();
  const line = out[row];
  if (line === undefined) return out;
  out[row] = line.slice(0, col) + text + line.slice(col + text.length);
  return out;
}

function patches(base: SpriteFrame, list: Array<[number, number, string]>): SpriteFrame {
  return list.reduce((rows, [row, col, text]) => put(rows, row, col, text), base.slice());
}

// ---------------------------------------------------------------------------
// Sender avatars (16x16, two frames each: idle + react)
// ---------------------------------------------------------------------------

const MOM: SpriteFrame = [
  '................',
  '....hhhhhhhh....',
  '...hhsssssshh...',
  '..hhsssssssshh..',
  '..hssssssssssh..',
  '..hssksssskssh..',
  '..hssssssssssh..',
  '..hsssrrrrrssh..',
  '...hssrrrrssh...',
  '....hssssssh....',
  '.....hhhhhh.....',
  '...aaaaaaaaaa...',
  '..aaawwaawwaaa..',
  '..aaawaaaaawaa..',
  '...aaaaaaaaaa...',
  '....aaaaaaaa....',
];

const SIR: SpriteFrame = [
  '................',
  '....hhhhhhhh....',
  '...hhhhhhhhhh...',
  '...hssssssssh...',
  '...kkkkkkkkkk...',
  '...hskksskksh...',
  '...hssssssssh...',
  '...hsssmmsssh...',
  '...hssssssssh...',
  '....hssssssh....',
  '.....hhhhhh.....',
  '...KKKKwwKKKK...',
  '..KKKKKrrKKKKK..',
  '..KKKKKrrKKKKK..',
  '..KKKKKKKKKKKK..',
  '................',
];

const BRO: SpriteFrame = [
  '................',
  '....gggggggg....',
  '...gggggggggg...',
  '..gggggggggggg..',
  '..ggwwggggwwgg..',
  '..ggwkggggwkgg..',
  '..gggggggggggg..',
  '..ggggkkkkgggg..',
  '..gggggggggggg..',
  '..gggggggggggg..',
  '...gggggggggg...',
  '....gggggggg....',
  '.....gg.gg......',
  '.....gg.........',
  '................',
  '................',
];

const GREMLIN: SpriteFrame = [
  '................',
  '..v..........v..',
  '..vv........vv..',
  '...vvvvvvvvvv...',
  '..vvvvvvvvvvvv..',
  '..vvccvvvvccvv..',
  '..vvckvvvvckvv..',
  '..vvvvvvvvvvvv..',
  '..vvvkkkkkkvvv..',
  '..vvvkwkkwkvvv..',
  '...vvvvvvvvvv...',
  '...vvvvvvvvvv...',
  '....vvvvvvvv....',
  '....vv....vv....',
  '................',
  '................',
];

const GOBLIN: SpriteFrame = [
  '................',
  '...pp......pp...',
  '..pppp....pppp..',
  '..pppppppppppp..',
  '..ppwwppppwwpp..',
  '..ppwkppppwkpp..',
  '..pppppppppppp..',
  '..pppppkkppppp..',
  '..ppppkkkkpppp..',
  '...pppppppppp...',
  '....pppppppp....',
  '.....pp..pp.....',
  '....pp....pp....',
  '................',
  '................',
  '................',
];

const RABBIT: SpriteFrame = [
  '.ww..........ww.',
  '.wkw........wkw.',
  '.wwww......wwww.',
  '.wwwwwwwwwwwwww.',
  '.wwwwwwwwwwwwww.',
  '.wwkkwwwwwwkkww.',
  '.wwkkwwwwwwkkww.',
  '.wwwwwwwwwwwwww.',
  '.wwwrrrrrrrrwww.',
  '.wwwrwwwwwwrwww.',
  '.wwwwwwwwwwwwww.',
  '..wwwwwwwwwwww..',
  '...wwwwwwwwww...',
  '....ww....ww....',
  '................',
  '................',
];

const AUNTIE: SpriteFrame = [
  '................',
  '.....hhhhhh.....',
  '....hhhhhhhh....',
  '....hssssssh....',
  '....hssrrssh....',
  '...kkkkkkkkkk...',
  '...ksskkssskk...',
  '...hssssssssh...',
  '....hssrrssh....',
  '.....ssssss.....',
  '...YYYYYYYYYY...',
  '..YYooYYYYooYY..',
  '..YYYYYYYYYYYY..',
  '...YYYYYYYYYY...',
  '....YYYYYYYY....',
  '................',
];

const TEAMMATE: SpriteFrame = [
  '................',
  '....bbbbbbbb....',
  '...bbssssssbb...',
  '..bBssssssssBb..',
  '..bBssksskssBb..',
  '..bBssssssssBb..',
  '..bbssssssssbb..',
  '...bbssssssbb...',
  '....bbbbbbbb....',
  '...cccccccccc...',
  '..cccccccccccc..',
  '..cccwwccwwccc..',
  '..cccccccccccc..',
  '...cccccccccc...',
  '....cc....cc....',
  '....cc....cc....',
];

const SPAMBOT: SpriteFrame = [
  '.......rr.......',
  '.......rr.......',
  '.......rr.......',
  '....mmmmmmmm....',
  '...mMMMMMMMMm...',
  '...mMyyMMyyMm...',
  '...mMkkMMkkMm...',
  '...mmmmmmmmmm...',
  '...mmkkkkkkmm...',
  '...mmmmmmmmmm...',
  '....mmmmmmmm....',
  '...mmMmmmmMmm...',
  '...mmmmmmmmmm...',
  '...mm.mmmm.mm...',
  '................',
  '................',
];

const BOSS: SpriteFrame = [
  '................',
  '..h..hhhhhhhh...',
  '.hh.hhhhhhhhhh..',
  '.h.hhhsssssshh..',
  '...hhssssssssh..',
  '...kkkkkkkkkkk..',
  '...kskksskkksk..',
  '...hsssssssssh..',
  '...hsssRRRRssh..',
  '...hsssssssssh..',
  '....hsssssssh...',
  '.....hhhhhhh..r.',
  '...KKKKwwKKKK..r',
  '..KKKKKrrKKKKK.r',
  '..KKKKrrKKKKKK.r',
  '..KKKKKKKKKKKK..',
];

export const SENDER_SPRITES: Record<string, SpriteFrame[]> = {
  mom: [MOM, patches(MOM, [[3, 8, 'r'], [5, 9, 'r']])],
  sir: [SIR, patches(SIR, [[5, 9, 'R'], [14, 14, 'r']])],
  bro: [BRO, patches(BRO, [[4, 4, 'g'], [5, 5, 'k']])],
  gremlin: [GREMLIN, patches(GREMLIN, [[5, 4, 'y'], [9, 6, 'k']])],
  goblin: [GOBLIN, patches(GOBLIN, [[4, 4, 'y'], [5, 5, 'k']])],
  rabbit: [RABBIT, patches(RABBIT, [[8, 4, 'y'], [9, 5, 'w']])],
  auntie: [AUNTIE, patches(AUNTIE, [[6, 5, 'k'], [8, 10, 'R']])],
  teammate: [TEAMMATE, patches(TEAMMATE, [[5, 5, 'w'], [11, 6, 'y']])],
  spambot: [SPAMBOT, patches(SPAMBOT, [[5, 5, 'R'], [8, 6, 'w']])],
  boss: [BOSS, patches(BOSS, [[12, 14, 'y'], [6, 5, 'R']])],
};

// ---------------------------------------------------------------------------
// The player at the desk (24x24): focused / startled / happy / sweating / cooked / winner
// ---------------------------------------------------------------------------

export type PlayerMood = 'focus' | 'happy' | 'startled' | 'sweat' | 'cooked' | 'win';

const PLAYER_BASE: SpriteFrame = [
  '........................',
  '.......hhhhhhhhhh.......',
  '......hhhhhhhhhhhh......',
  '.....hhhhhhhhhhhhhh.....',
  '.....hhhsssssssshhh.....',
  '.....hhsssssssssshh.....',
  '.....hssskssssksssh.....',
  '.....hssssssssssssh.....',
  '......sssskkkssss.......',
  '.......ssssssssss.......',
  '.......dssssssssd.......',
  '....bbbbbbbbbbbbbbbb....',
  '...bbbbbbbbbbbbbbbbbb...',
  '..bbbbbbbbbbbbbbbbbbbb..',
  '..bbbbbbbbbbbbbbbbbbbb..',
  '..bbssbbbbbbbbbbbbssbb..',
  '..bbssbbbbbbbbbbbbssbb..',
  '..bbbbbbbbbbbbbbbbbbbb..',
  '..MMMMMMMMMMMMMMMMMMMM..',
  '..MMMMMMMMMMMMMMMMMMMM..',
  '..LLLLLLLLL..cccccc.....',
  '..LwwLLwLLL..cwwwwc.....',
  '..LwLwLwLLL..cwwwwc.....',
  '..LLLLLLLLL..cccccc.....',
];

type PlayerMoods = Record<PlayerMood, SpriteFrame[]>;

/** Replaces every pixel of a given palette character in each frame. */
function recolorFrames(frames: SpriteFrame[], map: Record<string, string>): SpriteFrame[] {
  const keys = Object.keys(map);
  if (!keys.length) return frames;
  return frames.map((rows) => rows.map((row) => row.replace(/./g, (ch) => map[ch] ?? ch)));
}

function buildPlayerMoods(base: SpriteFrame): PlayerMoods {
  const focusA = patches(base, [
    [20, 3, 'w'],
    [21, 3, 'L'],
    [5, 20, 'c'],
  ]);
  const focusB = patches(base, [
    [20, 4, 'w'],
    [21, 5, 'w'],
    [4, 21, 'c'],
  ]);
  const happy = patches(base, [
    [6, 8, 'kk'],
    [6, 13, 'kk'],
    [8, 6, 'ssssRRRRssss'],
    [4, 2, 'y'],
    [2, 21, 'y'],
  ]);
  const happy2 = patches(happy, [
    [4, 2, '.'],
    [2, 21, '.'],
    [1, 21, 'y'],
    [5, 1, 'y'],
  ]);
  const startled = patches(base, [
    [6, 8, 'ww'],
    [6, 13, 'ww'],
    [8, 10, 'kkkk'],
    [3, 21, 'r'],
    [4, 21, 'r'],
    [5, 21, 'r'],
    [6, 21, '.'],
    [1, 1, 'y'],
    [2, 22, 'y'],
  ]);
  const sweat = patches(base, [
    [4, 20, 'c'],
    [5, 21, 'c'],
    [6, 20, 'c'],
    [8, 10, 'kkkk'],
    [13, 2, 'a'],
    [13, 20, 'a'],
  ]);
  const sweat2 = patches(sweat, [
    [4, 20, '.'],
    [5, 21, 'c'],
    [6, 21, 'c'],
    [5, 2, 'c'],
  ]);
  const cooked = patches(base, [
    [0, 7, 'yoyooyo'],
    [1, 5, 'oyo'],
    [1, 16, 'oyo'],
    [2, 3, 'oy'],
    [2, 19, 'yo'],
    [3, 2, 'ry'],
    [3, 20, 'yr'],
    [4, 4, 'ryo'],
    [4, 19, 'oyr'],
    [6, 8, 'RR'],
    [6, 13, 'RR'],
    [8, 10, 'RRRR'],
    [15, 2, 'aa'],
    [15, 20, 'aa'],
  ]);
  const cooked2 = patches(cooked, [
    [0, 7, 'oyoyyoo'],
    [1, 5, 'yoy'],
    [1, 16, 'yoy'],
    [3, 2, 'yr'],
    [3, 20, 'ry'],
    [2, 21, 'y'],
    [5, 2, 'o'],
  ]);
  const winner = patches(base, [
    [0, 6, 'bbbbbbbbbbbb'],
    [1, 5, 'bBBBBBBBBBBbb'],
    [2, 4, 'bbbbbbbbbbbbbb'],
    [2, 3, 'bbbbbbbbbbbbbbb'],
    [6, 7, 'kkkkkkkkkkk'],
    [6, 9, 'w'],
    [8, 6, 'ssssRRRRssss'],
    [0, 2, 'y'],
    [0, 21, 'y'],
    [3, 22, 'y'],
  ]);
  const winner2 = patches(winner, [
    [0, 2, '.'],
    [0, 21, '.'],
    [1, 22, 'y'],
    [4, 1, 'y'],
  ]);

  return {
    focus: [focusA, focusB],
    happy: [happy, happy2],
    startled: [startled, patches(startled, [[3, 21, 'r'], [4, 21, 'r'], [5, 21, 'r'], [6, 21, 'r']])],
    sweat: [sweat, sweat2],
    cooked: [cooked, cooked2],
    win: [winner, winner2],
  };
}

// Character variants built from the same 24x24 base so every mood/expression
// works for both students. The girl keeps the same simple look as the boy:
// normal long hair with a side-swept fringe and her own purple top.
const LONG_HAIR_PATCHES: Array<[number, number, string]> = [
  [4, 3, 'hh'],
  [4, 19, 'hh'],
  [5, 3, 'hh'],
  [5, 19, 'hh'],
  [6, 3, 'hh'],
  [6, 19, 'hh'],
  [7, 3, 'hh'],
  [7, 19, 'hh'],
  [8, 3, 'hhh'],
  [8, 18, 'hhh'],
  [9, 3, 'hhhh'],
  [9, 17, 'hhhh'],
  [10, 2, 'hhhhh'],
  [10, 17, 'hhhhh'],
  [11, 2, 'hh'],
  [11, 20, 'hh'],
  [12, 2, 'hh'],
  [12, 20, 'hh'],
  [13, 2, 'hh'],
  [13, 20, 'hh'],
  [14, 2, 'hh'],
  [14, 20, 'hh'],
  [15, 2, 'h'],
  [15, 21, 'h'],
  [16, 2, 'h'],
  [16, 21, 'h'],
  [17, 2, 'hh'],
  [17, 20, 'hh'],
  // side-swept fringe
  [4, 8, 'hh'],
  [5, 16, 'h'],
];

interface CharacterBuild {
  base: SpriteFrame;
  recolor: Record<string, string>;
}

const CHARACTER_BUILDS: Record<CharacterId, CharacterBuild> = {
  boy: { base: PLAYER_BASE, recolor: {} },
  girl: { base: patches(PLAYER_BASE, LONG_HAIR_PATCHES), recolor: { b: 'v', B: 'V' } },
};

export const PLAYER_CHARACTER_SPRITES: Record<CharacterId, PlayerMoods> = Object.fromEntries(
  (Object.keys(CHARACTER_BUILDS) as CharacterId[]).map((id) => {
    const build = CHARACTER_BUILDS[id];
    const moods = buildPlayerMoods(build.base);
    for (const mood of Object.keys(moods) as PlayerMood[]) {
      moods[mood] = recolorFrames(moods[mood], build.recolor);
    }
    return [id, moods];
  }),
) as Record<CharacterId, PlayerMoods>;

/** Default boy frames, kept as the canonical map for existing callers/tests. */
export const PLAYER_SPRITES: PlayerMoods = PLAYER_CHARACTER_SPRITES[DEFAULT_CHARACTER];

export function playerMoodFrames(character: CharacterId, mood: PlayerMood): SpriteFrame[] {
  const cid = isCharacterId(character) ? character : DEFAULT_CHARACTER;
  return (PLAYER_CHARACTER_SPRITES[cid] ?? PLAYER_SPRITES)[mood] ?? [];
}

/** Maps the game's sender_type to a sender character id from src/content/senders.json. */
export const SENDER_TYPE_TO_ID: Record<string, string> = {
  mom: 'mom',
  sir: 'sir',
  friend: 'friend',
  discord: 'discord',
  reels: 'reels',
  youtube: 'youtube',
  teammate: 'teammate',
  college: 'college',
  shopping: 'spam',
  spam: 'spam',
  sms: 'mom',
  call: 'mom',
};

/** Maps the game's sender_type to a sprite key in SENDER_SPRITES. */
const SENDER_TYPE_TO_SPRITE: Record<string, string> = {
  mom: 'mom',
  sir: 'sir',
  friend: 'bro',
  discord: 'gremlin',
  reels: 'goblin',
  youtube: 'rabbit',
  teammate: 'teammate',
  college: 'auntie',
  shopping: 'spambot',
  spam: 'spambot',
};

export function avatarSpriteForSender(senderType: string): string {
  return SENDER_TYPE_TO_SPRITE[senderType] ?? 'spambot';
}

// ---------------------------------------------------------------------------
// Renderer
// ---------------------------------------------------------------------------

const urlCache = new Map<string, string>();
const frameCache = new Map<string, string[]>();

function renderMap(rows: SpriteFrame, scale: number): string {
  const h = rows.length;
  const w = rows[0]?.length ?? 0;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    if (row.length !== w) continue;
    for (let x = 0; x < w; x++) {
      const color = PALETTE[row[x]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return canvas.toDataURL('image/png');
}

function renderUrl(key: string, rows: SpriteFrame | undefined, scale = 5): string {
  const cached = urlCache.get(key);
  if (cached !== undefined) return cached;
  let url = '';
  if (rows) {
    try {
      url = renderMap(rows, scale);
    } catch {
      url = '';
    }
  }
  urlCache.set(key, url);
  return url;
}

/** Data URL for a sprite frame. `key` looks like `sender:mom:0`, `player:focus:1`, `player:girl:focus:0`. */
export function spriteUrl(key: string): string {
  const parts = key.split(':');
  if (parts[0] === 'player' && parts.length === 4) {
    return playerSpriteUrl(parts[2] as PlayerMood, Number(parts[3]) || 0, parts[1] as CharacterId);
  }
  const [kind, name, frameRaw] = parts;
  const frame = Number(frameRaw) || 0;
  if (kind === 'player') return playerSpriteUrl(name as PlayerMood, frame);
  const frames = SENDER_SPRITES[name] ?? [];
  const rows = frames.length ? frames[((frame % frames.length) + frames.length) % frames.length] : undefined;
  return renderUrl(`sender:${name}:${frame}`, rows, 5);
}

export function senderAvatarUrl(senderType: string, frame = 0): string {
  return spriteUrl(`sender:${avatarSpriteForSender(senderType)}:${frame % 2}`);
}

export function playerSpriteUrl(mood: PlayerMood, frame = 0, character: CharacterId = DEFAULT_CHARACTER): string {
  const cid = isCharacterId(character) ? character : DEFAULT_CHARACTER;
  const key = `player:${cid}:${mood}:${frame}`;
  const cached = urlCache.get(key);
  if (cached !== undefined) return cached;
  const frames = playerMoodFrames(cid, mood);
  const rows = frames.length ? frames[((frame % frames.length) + frames.length) % frames.length] : undefined;
  return renderUrl(key, rows, 5);
}

export function playerFrames(mood: PlayerMood, character: CharacterId = DEFAULT_CHARACTER): string[] {
  const cid = isCharacterId(character) ? character : DEFAULT_CHARACTER;
  const cacheKey = `${cid}:${mood}`;
  const cached = frameCache.get(cacheKey);
  if (cached) return cached;
  const frames = [playerSpriteUrl(mood, 0, cid), playerSpriteUrl(mood, 1, cid)];
  frameCache.set(cacheKey, frames);
  return frames;
}

/** Flips an <img> through frames; returns a stop function. Respects prefers-reduced-motion. */
export function animateFrames(img: HTMLImageElement, frames: string[], ms = 420): () => void {
  if (!frames.length) return () => {};
  img.src = frames[0];
  if (frames.length < 2) return () => {};
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return () => {};
  let i = 0;
  const id = window.setInterval(() => {
    i = (i + 1) % frames.length;
    img.src = frames[i];
  }, ms);
  return () => window.clearInterval(id);
}

/** A pre-rendered avatar element (img) as a small pixel-art square. */
export function avatarImg(senderType: string, cls = 'pix-avatar'): string {
  return `<img class="${cls}" src="${senderAvatarUrl(senderType, 0)}" alt="" draggable="false" />`;
}

/** Validates every sprite map is rectangular (used by tests). */
export function validateSpriteMaps(): string[] {
  const problems: string[] = [];
  const check = (kind: string, name: string, frames: SpriteFrame[]) => {
    if (!frames.length) problems.push(`${kind}:${name}: empty`);
    frames.forEach((rows, fi) => {
      if (rows.length !== 16 && rows.length !== 24) {
        problems.push(`${kind}:${name}:${fi}: unexpected height ${rows.length}`);
      }
      const w = rows[0]?.length ?? 0;
      rows.forEach((r, ri) => {
        if (r.length !== w) problems.push(`${kind}:${name}:${fi}: row ${ri} length ${r.length} != ${w}`);
        for (const ch of r) if (!(ch in PALETTE)) problems.push(`${kind}:${name}:${fi}: row ${ri} unknown pixel '${ch}'`);
      });
    });
  };
  for (const [name, frames] of Object.entries(SENDER_SPRITES)) check('sender', name, frames);
  for (const [charId, moods] of Object.entries(PLAYER_CHARACTER_SPRITES)) {
    for (const [mood, frames] of Object.entries(moods)) check(`player:${charId}`, mood, frames);
  }
  return problems;
}
