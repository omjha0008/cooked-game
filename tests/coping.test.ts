import { describe, expect, it } from 'vitest';
import copings from '../src/content/copings.json';
import { DEFAULT_COPING_TUNING, RULES, TOTAL_DAYS, dayConfig } from '../src/game/config';
import {
  COPING_OPTIONS,
  copingsForDay,
  copingEffect,
  copingHint,
  copingOptionFor,
  copingTuning,
  type CopingOption,
} from '../src/game/coping';
import { act, activePings, createRound, tick } from '../src/game/engine';
import { startCookedFor } from '../src/game/scoring';
import { applyCoping, buildBaseSlots, buildSpawnSchedule, ttlForSlot } from '../src/game/slots';
import { hasBadContent } from '../src/game/validate';
import type { CopingMove, CopingTuning, Slot } from '../src/game/types';

const MOVES: CopingMove[] = ['phone_away', 'night_plan', 'study_partner'];

describe('daily coping menu', () => {
  it('offers three day-specific cards, one per mechanic, on each of the 7 days', () => {
    expect(COPING_OPTIONS).toEqual(copings);
    expect(COPING_OPTIONS).toHaveLength(TOTAL_DAYS * MOVES.length);

    const ids = new Set<string>();
    const names = new Set<string>();
    const menus = new Set<string>();
    for (let day = 1; day <= TOTAL_DAYS; day++) {
      const options = copingsForDay(day);
      expect(options).toHaveLength(3);
      expect(options.map((o) => o.move)).toEqual(MOVES);
      expect(options.every((o) => o.day === day)).toBe(true);

      const menuKey = options.map((o) => o.name).join(' | ');
      expect(menus.has(menuKey), `day ${day} menu should be unique`).toBe(false);
      menus.add(menuKey);

      for (const o of options) {
        expect(ids.has(o.id), `duplicate id ${o.id}`).toBe(false);
        ids.add(o.id);
        expect(names.has(o.name), `duplicate name ${o.name}`).toBe(false);
        names.add(o.name);
        expect(o.name.length).toBeGreaterThan(6);
        expect(o.name.length).toBeLessThanOrEqual(26);
        expect(o.desc.length).toBeGreaterThan(25);
        expect(o.desc.length).toBeLessThanOrEqual(80);
        expect(hasBadContent(o.name)).toBe(false);
        expect(hasBadContent(o.desc)).toBe(false);
        expect(copingEffect(o)).not.toMatch(/\{\w+\}|NaN|undefined/);
      }
    }

    expect(copingOptionFor(3, 'night_plan')?.day).toBe(3);
    expect(copingsForDay(99)).toEqual(copingsForDay(TOTAL_DAYS));
    expect(copingsForDay(0)).toEqual(copingsForDay(1));
  });

  it('is fixed for a given day (no per-run randomness or time-of-day variation)', () => {
    expect(copingsForDay(1).map((o) => o.name)).toEqual([
      'Phone in the drawer',
      'Sunday-night list',
      'Library table buddy',
    ]);
    expect(copingsForDay(2).map((o) => o.name)).toEqual([
      'Mute the group chat',
      'Bag packed before bed',
      'Accountability text',
    ]);
    for (let day = 1; day <= TOTAL_DAYS; day++) {
      const a = copingsForDay(day);
      const b = copingsForDay(day);
      expect(b).toEqual(a);
      expect(new Set(a.map((o) => o.id)).size).toBe(3);
      expect(new Set(a.map((o) => o.name)).size).toBe(3);
    }
  });

  it('changes every card from one day to the next', () => {
    for (let day = 1; day < TOTAL_DAYS; day++) {
      for (const move of MOVES) {
        const a = copingOptionFor(day, move)!;
        const b = copingOptionFor(day + 1, move)!;
        expect(a.name, `day ${day} -> ${day + 1} ${move}`).not.toBe(b.name);
        expect(a.desc, `day ${day} -> ${day + 1} ${move}`).not.toBe(b.desc);
      }
    }
  });

  it('varies the actual effect numbers across the week and formats copy from tuning', () => {
    for (const move of MOVES) {
      const effects = new Set(Array.from({ length: TOTAL_DAYS }, (_, i) => copingEffect(copingOptionFor(i + 1, move)!)));
      expect(effects.size, `${move} should vary across the week`).toBeGreaterThanOrEqual(3);
    }
    expect(copingEffect(copingOptionFor(1, 'phone_away')!)).toBe('30% fewer pings · matters lose 1.5s of fuse');
    expect(copingEffect(copingOptionFor(1, 'night_plan')!)).toBe('First 8s: calm spawns · ×1.3 score on early calls');
    expect(copingEffect(copingOptionFor(1, 'study_partner')!)).toBe('Noise pings halved · start the day +3% cooked');
    expect(copingHint(copingOptionFor(7, 'night_plan')!).title).toBe('EXAM-EVE GAME PLAN');
  });

  it('keeps daily tuning within safe bounds around the baseline', () => {
    expect(DEFAULT_COPING_TUNING).toEqual({
      keepFraction: RULES.phoneAwayKeep,
      mattersLateMs: RULES.phoneAwayMattersLateMs,
      calmMs: RULES.nightPlanCalmMs,
      bonusMult: RULES.nightPlanBonusMult,
      calmFactor: RULES.nightPlanCalmFactor,
      startCooked: RULES.studyPartnerStartCooked,
    });

    for (const option of COPING_OPTIONS as CopingOption[]) {
      const t = copingTuning(option);
      if (option.move === 'phone_away') {
        expect(t.keepFraction).toBeGreaterThanOrEqual(0.55);
        expect(t.keepFraction).toBeLessThanOrEqual(0.75);
        expect(t.mattersLateMs).toBeGreaterThanOrEqual(1200);
        expect(t.mattersLateMs).toBeLessThanOrEqual(2300);
      } else if (option.move === 'night_plan') {
        expect(t.calmMs).toBeGreaterThanOrEqual(6000);
        expect(t.calmMs).toBeLessThanOrEqual(10000);
        expect(t.bonusMult).toBeGreaterThanOrEqual(1.2);
        expect(t.bonusMult).toBeLessThanOrEqual(1.45);
        expect(t.calmFactor).toBeGreaterThanOrEqual(2);
        expect(t.calmFactor).toBeLessThanOrEqual(2.6);
      } else {
        expect(t.startCooked).toBeGreaterThanOrEqual(3);
        expect(t.startCooked).toBeLessThanOrEqual(8);
      }
    }
  });
});

describe('daily tuning drives the mechanics', () => {
  it('phone_away uses the card keepFraction and fuse penalty', () => {
    const slots = buildBaseSlots(7, 3, 'none');
    const tuning: CopingTuning = { ...DEFAULT_COPING_TUNING, keepFraction: 0.55, mattersLateMs: 2200 };
    const kept = applyCoping(slots, 'phone_away', tuning);
    expect(kept).toHaveLength(Math.round(slots.length * 0.55));
    const matters = { truth: 'matters' as const };
    expect(ttlForSlot(matters, 3, 'phone_away', 'none', tuning)).toBe(dayConfig(3).ttlMs - 2200);
  });

  it('night_plan uses the card calm window, spawn factor and score multiplier', () => {
    const slots = buildBaseSlots(1, 1, 'none');
    const tuning: CopingTuning = {
      ...DEFAULT_COPING_TUNING,
      calmMs: 1000,
      calmFactor: 2.5,
      bonusMult: 1.5,
    };
    const calm = buildSpawnSchedule(slots.slice(0, 2), 1, 'night_plan', tuning);
    const normal = buildSpawnSchedule(slots.slice(0, 2), 1, 'phone_away', tuning);
    expect(calm[1] - calm[0]).toBeCloseTo(dayConfig(1).spawnMs * 2.5, 6);
    expect(calm[1]).toBeGreaterThan(normal[1]);

    const roundSlots: Slot[] = [
      { id: 'n1', category: 'noise', truth: 'noise', sender_type: 'reels', style: 'reels', bias: null },
      { id: 'n2', category: 'noise', truth: 'noise', sender_type: 'reels', style: 'reels', bias: null },
    ];
    const state = createRound({
      day: 1,
      seed: 1,
      coping: 'night_plan',
      copingTuning: tuning,
      weakSpot: 'none',
      baseSlots: roundSlots,
      notifications: roundSlots.map((s) => ({ id: s.id, sender: 'S', text: 't', why: 'w' })),
      startSanity: 100,
      startCooked: 0,
    });
    tick(state, state.pings[0].scheduledAt);
    const early = act(state, 'n1', 'swipe').find((e) => e.type === 'resolved');
    expect(early).toMatchObject({ points: 15, mult: 1.5 });

    // The second ping spawns after the 1s calm window, so it gets no bonus.
    tick(state, state.pings[1].scheduledAt - state.elapsed);
    expect(activePings(state).map((p) => p.id)).toEqual(['n2']);
    const late = act(state, 'n2', 'swipe').find((e) => e.type === 'resolved');
    expect(late).toMatchObject({ mult: 1 });
    expect(late && late.type === 'resolved' ? late.points : 0).toBe(10);
  });

  it('study_partner uses the card starting Cooked penalty', () => {
    const tuning = { ...DEFAULT_COPING_TUNING, startCooked: 7 };
    expect(startCookedFor(null, 'study_partner', tuning)).toBe(7);
    expect(startCookedFor(80, 'study_partner', tuning)).toBe(48 + 7);
    expect(startCookedFor(80, 'phone_away', tuning)).toBe(48);
  });
});
