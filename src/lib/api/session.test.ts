import { describe, expect, it } from 'vitest';
import { decodeToken, isExpired } from './session';

const encode = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = (claims: object) => `${encode({ alg: 'HS256' })}.${encode(claims)}.sig`;

describe('decodeToken', () => {
  it('reads the claims the dashboard needs', () => {
    const user = decodeToken(
      jwt({ sub: '1', email: 'a@b.co', name: 'Test Account', role: 'user', exp: 2000 })
    );
    expect(user).toEqual({
      id: '1',
      email: 'a@b.co',
      name: 'Test Account',
      role: 'user',
      exp: 2000,
    });
    expect(isExpired(user!, 1_999_000)).toBe(false);
    expect(isExpired(user!, 2_000_000)).toBe(true);
  });

  it('rejects malformed tokens', () => {
    expect(decodeToken('nope')).toBeNull();
    expect(decodeToken('a.b.c')).toBeNull();
    expect(decodeToken(jwt({ email: 'a@b.co' }))).toBeNull();
  });
});
