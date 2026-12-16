import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { proxy, safeNext } from './proxy';

const req = (path: string, cookie?: string) =>
  new NextRequest(new URL(path, 'http://localhost'), {
    headers: cookie ? { cookie: `cm_session=${cookie}` } : {},
  });

describe('proxy', () => {
  it('sends signed-out visitors to sign in, remembering deep links', () => {
    expect(proxy(req('/')).headers.get('location')).toBe('http://localhost/login');
    expect(proxy(req('/?site=x')).headers.get('location')).toBe(
      'http://localhost/login?next=%2F%3Fsite%3Dx'
    );
  });

  it('keeps signed-in users off the login page', () => {
    expect(proxy(req('/login', 't')).headers.get('location')).toBe('http://localhost/');
  });

  it('lets signed-in users through', () => {
    expect(proxy(req('/', 't')).headers.get('location')).toBeNull();
  });

  it('only allows same-site redirects', () => {
    expect(safeNext('//evil.com')).toBe('/');
    expect(safeNext('https://evil.com')).toBe('/');
    expect(safeNext('/?site=a')).toBe('/?site=a');
  });
});
