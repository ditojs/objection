
import { describe, it, expect } from 'vitest';
import { camelCase } from '../../../lib/utils/identifierMapping.js';

describe('camelCase with upperCase enabled', () => {
  it('preserves names whose only lowercase letter is first', () => {
    expect(camelCase('aB', { upperCase: true })).toBe('aB');
    expect(camelCase('aBC', { upperCase: true })).toBe('aBC');
  });

  it('still converts uppercase snake case', () => {
    expect(camelCase('A_B', { upperCase: true })).toBe('aB');
    expect(camelCase('USER_NAME', { upperCase: true })).toBe('userName');
  });

  it('preserves an already converted name', () => {
    const name = camelCase('A_B', { upperCase: true });
    expect(camelCase(name, { upperCase: true })).toBe('aB');
  });
});
