import { describe, expect, it } from 'vitest';
import {
  CHARACTERS,
  DEFAULT_CHARACTER,
  characterIndex,
  characterMeta,
  isCharacterId,
  nextCharacter,
  type CharacterId,
} from '../src/ui/characters';
import {
  PLAYER_CHARACTER_SPRITES,
  PLAYER_SPRITES,
  playerMoodFrames,
  validateSpriteMaps,
  type PlayerMood,
} from '../src/ui/sprites';

const MOODS: PlayerMood[] = ['focus', 'happy', 'startled', 'sweat', 'cooked', 'win'];
const IDS: CharacterId[] = ['boy', 'girl'];

describe('player character picker options', () => {
  it('registers just the original boy and a normal girl, with boy as default', () => {
    expect(CHARACTERS.map((c) => c.id)).toEqual(IDS);
    expect(new Set(CHARACTERS.map((c) => c.name)).size).toBe(CHARACTERS.length);
    expect(new Set(CHARACTERS.map((c) => c.label)).size).toBe(CHARACTERS.length);
    expect(new Set(CHARACTERS.map((c) => c.blurb)).size).toBe(CHARACTERS.length);
    expect(characterMeta('boy').name).toBe('BOY');
    expect(characterMeta('girl').name).toBe('GIRL');
    expect(DEFAULT_CHARACTER).toBe('boy');
    for (const id of IDS) {
      expect(isCharacterId(id)).toBe(true);
      const meta = characterMeta(id);
      expect(meta.id).toBe(id);
      expect(meta.name.length).toBeGreaterThan(1);
      expect(meta.label.length).toBeGreaterThan(2);
      expect(meta.blurb.length).toBeGreaterThan(8);
    }
    // Removed options no longer validate and fall back to the default boy.
    for (const removed of ['boy_glasses', 'girl_glasses', 'girl_curls', 'dog', null, undefined]) {
      expect(isCharacterId(removed)).toBe(false);
    }
    expect(characterIndex('girl')).toBe(1);
  });

  it('toggles between boy and girl in both directions', () => {
    expect(nextCharacter('boy', 1)).toBe('girl');
    expect(nextCharacter('girl', 1)).toBe('boy');
    expect(nextCharacter('boy', -1)).toBe('girl');
    expect(nextCharacter('girl', -1)).toBe('boy');
  });

  it('has two 24×24 frames for every mood of both characters and validates cleanly', () => {
    expect(validateSpriteMaps()).toEqual([]);
    for (const id of IDS) {
      const moods = PLAYER_CHARACTER_SPRITES[id];
      expect(moods, id).toBeTruthy();
      for (const mood of MOODS) {
        const frames = playerMoodFrames(id, mood);
        expect(frames.length, `${id}:${mood}`).toBeGreaterThanOrEqual(2);
        for (const frame of frames) {
          expect(frame.length).toBe(24);
          for (const row of frame) expect(row.length).toBe(24);
        }
      }
    }
    expect(PLAYER_SPRITES).toBe(PLAYER_CHARACTER_SPRITES.boy);
  });

  it('gives the girl simple long hair and a purple top while keeping the same face and moods', () => {
    const boy = playerMoodFrames('boy', 'focus')[0];
    const girl = playerMoodFrames('girl', 'focus')[0];

    expect(girl).not.toEqual(boy);
    // Same simple face: both eyes and the mouth are untouched.
    expect(girl[6].slice(9, 10)).toBe('k');
    expect(girl[6].slice(14, 15)).toBe('k');
    expect(girl[8].slice(10, 13)).toBe('kkk');
    // Long hair runs down the sides past the head onto the shoulders.
    expect(girl[12].slice(2, 4)).toBe('hh');
    expect(girl[12].slice(20, 22)).toBe('hh');
    // No glasses/curly extras: the face row is plain skin around the eyes.
    expect(girl[5]).not.toContain('k');
    // Purple outfit, recoloured on the winner cap too.
    expect(girl.join('\n')).toContain('v');
    for (const mood of MOODS) {
      for (const frame of playerMoodFrames('girl', mood)) {
        expect(frame.join('\n')).not.toContain('b');
      }
    }
    const boyWin = playerMoodFrames('boy', 'win')[0].join('\n');
    expect(boyWin).toContain('b');
  });
});

describe('character setting persistence', () => {
  it('defaults to boy, persists a choice and ignores invalid stored ids', async () => {
    const mem = new Map<string, string>();
    const fake = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, String(v)),
      removeItem: (k: string) => void mem.delete(k),
      clear: () => mem.clear(),
    };
    const prev = (globalThis as { localStorage?: unknown }).localStorage;
    (globalThis as { localStorage?: unknown }).localStorage = fake;
    try {
      const { getSettings, saveSettings } = await import('../src/storage');
      expect(getSettings().character).toBe('boy');
      expect(saveSettings({ character: 'girl' }).character).toBe('girl');
      expect(getSettings().character).toBe('girl');
      mem.set('cooked.v1.settings', JSON.stringify({ character: 'girl_curls' }));
      expect(getSettings().character).toBe('boy');
      mem.set('cooked.v1.settings', JSON.stringify({ character: 'not-real' }));
      expect(getSettings().character).toBe('boy');
    } finally {
      if (prev === undefined) delete (globalThis as { localStorage?: unknown }).localStorage;
      else (globalThis as { localStorage?: unknown }).localStorage = prev;
    }
  });
});
