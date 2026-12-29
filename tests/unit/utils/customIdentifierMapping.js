
import { describe, it, expect } from 'vitest';
import { knexIdentifierMapping } from '../../../lib/utils/identifierMapping.js';

describe('custom identifier mappings', () => {
  const mappers = knexIdentifierMapping({
    FIRST_NAME: 'firstName',
  });

  const wrap = (identifier) =>
    mappers.wrapIdentifier(identifier, (str) => str);

  it('formats explicitly mapped identifiers', () => {
    expect(wrap('firstName')).toBe('FIRST_NAME');
  });

  it('parses explicitly mapped identifiers', () => {
    expect(
      mappers.postProcessResponse({ FIRST_NAME: 'Alice' }),
    ).toEqual({ firstName: 'Alice' });
  });

  it('preserves unmapped identifiers', () => {
    expect(wrap('ordinary')).toBe('ordinary');
  });

  it('preserves unmapped built-in property names', () => {
    expect(wrap('constructor')).toBe('constructor');
    expect(wrap('toString')).toBe('toString');
    expect(wrap('hasOwnProperty')).toBe('hasOwnProperty');
  });

  it('preserves unmapped property names in responses', () => {
    expect(
      mappers.postProcessResponse({
        constructor: 'Alice',
        toString: 'Bob',
      }),
    ).toEqual({
      constructor: 'Alice',
      toString: 'Bob',
    });
  });

  it('supports explicitly mapped built-in property names', () => {
    const custom = knexIdentifierMapping({
      DISPLAY_NAME: 'constructor',
    });

    expect(
      custom.wrapIdentifier('constructor', (str) => str),
    ).toBe('DISPLAY_NAME');

    expect(
      custom.postProcessResponse({ DISPLAY_NAME: 'Alice' }),
    ).toEqual({ constructor: 'Alice' });
  });
});
