// Player character options shown in the title-screen slider. The pixel grids
// themselves live in sprites.ts; this module holds the ordering/metadata shared
// by the picker, storage and the round/summary/result screens.

export type CharacterId = 'boy' | 'girl';

export interface CharacterMeta {
  id: CharacterId;
  /** Compact label used on the picker cards (pixel font). */
  name: string;
  /** Accessible description / sentence-case label. */
  label: string;
  /** Message shown next to the CHARACTER label above the slider. */
  blurb: string;
}

export const CHARACTERS: CharacterMeta[] = [
  { id: 'boy', name: 'BOY', label: 'Boy', blurb: 'original recipe. zero sleep.' },
  { id: 'girl', name: 'GIRL', label: 'Girl', blurb: 'same chaos, longer hair.' },
];

export const DEFAULT_CHARACTER: CharacterId = 'boy';

export function isCharacterId(value: unknown): value is CharacterId {
  return typeof value === 'string' && CHARACTERS.some((c) => c.id === value);
}

export function characterMeta(id: CharacterId): CharacterMeta {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}

export function characterIndex(id: CharacterId): number {
  const i = CHARACTERS.findIndex((c) => c.id === id);
  return i < 0 ? 0 : i;
}

/** Cycles through the character list, wrapping in both directions. */
export function nextCharacter(id: CharacterId, step = 1): CharacterId {
  const len = CHARACTERS.length;
  const start = characterIndex(id);
  return CHARACTERS[(((start + step) % len) + len) % len].id;
}
