import { describe, expect, it } from 'vitest';
import { DEFAULT_FORM, describeIssues, fieldErrors, toProfile } from './formState';

describe('toProfile', () => {
  it('turns the default household form into a valid profile', () => {
    const result = toProfile(DEFAULT_FORM);
    expect(result).toMatchObject({ ok: true, profile: { audience: 'household', city: 'Delhi', adults: 2 } });
  });

  it('builds a community profile, with device coordinates and an AQI override when given', () => {
    const result = toProfile({ ...DEFAULT_FORM, audience: 'community', coords: { latitude: 28.61, longitude: 77.2 }, aqiOverride: '150' });
    expect(result).toMatchObject({
      ok: true,
      profile: { audience: 'community', members: 200, latitude: 28.61, longitude: 77.2, aqiOverride: 150 },
    });
  });

  it('reports problems with friendly field names', () => {
    const result = toProfile({ ...DEFAULT_FORM, adults: 0 });
    expect(result.ok).toBe(false);
    expect(!result.ok && result.error).toContain('Adults');
  });

  it('falls back to the raw path for fields without a label', () => {
    expect(describeIssues([{ code: 'custom', path: ['mystery'], message: 'bad' }])).toBe('mystery: bad');
  });
});

describe('fieldErrors', () => {
  it('gives one message per field, keeping the first problem, and returns them from toProfile', () => {
    const issues = [
      { code: 'custom', path: ['adults'], message: 'first' },
      { code: 'custom', path: ['adults'], message: 'second' },
      { code: 'custom', path: ['city'], message: 'city bad' },
    ] as Parameters<typeof fieldErrors>[0];
    expect(fieldErrors(issues)).toEqual({ adults: 'first', city: 'city bad' });
    const result = toProfile({ ...DEFAULT_FORM, adults: 0, city: '' });
    expect(!result.ok && Object.keys(result.fields)).toEqual(expect.arrayContaining(['adults', 'city']));
  });
});
