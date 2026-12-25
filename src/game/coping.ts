// Day-specific coping options. Each day offers one card per core mechanic
// (phone_away / night_plan / study_partner), with its own name, flavour and
// tuning, so the menu changes every day without any AI calls.
import copingsRaw from '../content/copings.json';
import { DEFAULT_COPING_TUNING, TOTAL_DAYS } from './config';
import type { CopingMove, CopingTuning } from './types';

export interface CopingOption {
  day: number;
  id: string;
  move: CopingMove;
  name: string;
  desc: string;
  tag: string;
  tuning?: Partial<CopingTuning>;
}

export const COPING_OPTIONS = copingsRaw as unknown as CopingOption[];

const MOVE_ORDER: CopingMove[] = ['phone_away', 'night_plan', 'study_partner'];

/** Merges a card's overrides onto the baseline balance values. */
export function copingTuning(option?: Pick<CopingOption, 'tuning'> | null): CopingTuning {
  return { ...DEFAULT_COPING_TUNING, ...(option?.tuning ?? {}) };
}

/** The three coping cards shown before a given day (always ordered the same way). */
export function copingsForDay(day: number): CopingOption[] {
  const safeDay = Math.min(Math.max(1, Math.floor(day) || 1), TOTAL_DAYS);
  return MOVE_ORDER.map((move) => COPING_OPTIONS.find((o) => o.day === safeDay && o.move === move)).filter(
    (o): o is CopingOption => !!o,
  );
}

export function copingOptionFor(day: number, move: CopingMove): CopingOption | undefined {
  return copingsForDay(day).find((o) => o.move === move);
}

function tidy(n: number): string {
  return String(Number(n.toFixed(2)));
}

function secs(ms: number): string {
  return (ms / 1000).toFixed(1);
}

/** Exact effect line generated from the card's tuning so UI copy never drifts from code. */
export function copingEffect(option: CopingOption): string {
  const t = copingTuning(option);
  if (option.move === 'phone_away') {
    return `${Math.round((1 - t.keepFraction) * 100)}% fewer pings · matters lose ${secs(t.mattersLateMs)}s of fuse`;
  }
  if (option.move === 'night_plan') {
    return `First ${tidy(t.calmMs / 1000)}s: calm spawns · ×${tidy(t.bonusMult)} score on early calls`;
  }
  return `Noise pings halved · start the day +${tidy(t.startCooked)}% cooked`;
}

/** Banner shown in the round after choosing this card. */
export function copingHint(option: CopingOption): { title: string; hint: string } {
  const t = copingTuning(option);
  const title = option.name.toUpperCase();
  if (option.move === 'phone_away') {
    return { title, hint: `Fewer pings. Real ones arrive with ${secs(t.mattersLateMs)}s less fuse.` };
  }
  if (option.move === 'night_plan') {
    return {
      title,
      hint: `Calm start: slower spawns + ×${tidy(t.bonusMult)} score for the first ${tidy(t.calmMs / 1000)}s.`,
    };
  }
  return { title, hint: `Noise halved. You start at +${tidy(t.startCooked)}% cooked.` };
}
