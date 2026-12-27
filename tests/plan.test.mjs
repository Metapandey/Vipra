import test from 'node:test';
import assert from 'node:assert/strict';
import { nextWeek, savePlan, services, slots, languages } from '../src/plan.ts';

const now = new Date(2026, 11, 30, 23, 59);
const draft = { service: services[0].name, date: '2026-12-31', language: 'Hindi', time: '08:00' };
const save = (plans, values, editing) => savePlan(plans, { ...draft, ...values }, editing, now);

test('uses local dates across the new year and leap days', () => {
  assert.equal(nextWeek(now)[6].id, '2027-01-06');
  assert.equal(nextWeek(new Date(2028, 1, 28))[0].id, '2028-02-29');
});
test('all listed choices work', () => {
  for (const s of services)
    for (const time of slots)
      for (const language of languages)
        assert.equal(save([], { service: s.name, time, language })[0].service, s.name);
});
test('rejects invalid or expired options', () => {
  for (const values of [
    { date: '2026-12-30' },
    { date: '2027-01-07' },
    { date: 'garbage' },
    { time: '12:35' },
    { language: '' },
    { service: 'Fake' },
  ])
    assert.throws(() => save([], values));
});
test('no double booking, even when editing a different service', () => {
  const plans = save(save([], {}), { time: '15:00' });
  assert.throws(() => save(plans, { service: services[1].name }), /already/);
  assert.throws(() => save(plans, {}, plans[1]), /already/);
  assert.equal(plans.length, 2);
});
test('rescheduling replaces one record, preserves order and leaves input intact', () => {
  const original = save([], {});
  const changed = save(original, { date: '2027-01-01' }, original[0]);
  assert.equal(changed.length, 1);
  assert.equal(save(changed, {})[0].date, draft.date);
  assert.equal(original[0].date, draft.date);
  assert.throws(() => save([], {}, original[0]), /no longer/);
});
