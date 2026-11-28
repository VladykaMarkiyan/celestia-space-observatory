import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Repository scaffold', () => {
  it('has required coursework root artifacts', () => {
    const root = resolve(process.cwd());
    expect(existsSync(resolve(root, 'README.md'))).toBe(true);
    expect(existsSync(resolve(root, 'AGENTS.md'))).toBe(true);
    expect(existsSync(resolve(root, 'docs/autonomy-log.md'))).toBe(true);
    expect(existsSync(resolve(root, 'celestial-data.js'))).toBe(true);
  });
});
