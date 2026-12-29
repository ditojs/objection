
import { describe, it, expect } from 'vitest';
import { knexIdentifierMappers } from '../../../lib/utils/identifierMapping.js';

describe('identifier mapping with a custom separator', () => {
  const mappers = knexIdentifierMappers({
    idSeparator: '::',
    format: (str) => str.toUpperCase(),
    parse: (str) => str.toLowerCase(),
  });

  it('formats the entire identifier when no separator exists', () => {
    expect(
      mappers.wrapIdentifier('user_name', (str) => str),
    ).toBe('USER_NAME');
  });

  it('only formats the last part when a separator exists', () => {
    expect(
      mappers.wrapIdentifier('person::name', (str) => str),
    ).toBe('person::NAME');
  });

  it('parses the entire identifier when no separator exists', () => {
    expect(
      mappers.postProcessResponse({ USER_NAME: 'Alice' }),
    ).toEqual({ user_name: 'Alice' });
  });
});
