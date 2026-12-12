import { describe, expect, it } from 'vitest';
import { nextIndex, parentPath, parseFolder } from './catalog';
describe('Console navigation', () => {
    it('handles empty folders and initial selection', () => {
        expect(nextIndex(-1, 1, 0)).toBe(-1);
        expect(nextIndex(-1, 1, 3)).toBe(0);
        expect(nextIndex(-1, -1, 3)).toBe(2);
    });

    it('wraps selection at both boundaries', () => {
        expect(nextIndex(2, 1, 3)).toBe(0);
        expect(nextIndex(0, -1, 3)).toBe(2);
        expect(nextIndex(0, 1, 1)).toBe(0);
    });

    it('returns a deterministic parent without leaving the application', () => {
        expect(parentPath('/')).toBe('/');
        expect(parentPath('/experiences')).toBe('/');
        expect(parentPath('/experiences/hug?x=1')).toBe('/experiences');
    });
});

describe('JSON boundary', () => {
    const entry = { id: 'angular', label: 'Angular', subtitle: 'Frontend' };

    it('accepts empty and populated folders', () => {
        expect(parseFolder({ title: 'Skills', intro: '', entries: [] }).entries).toEqual([]);
        expect(parseFolder({ title: 'Skills', intro: '', entries: [entry] }).entries).toHaveLength(
            1,
        );
    });

    it('rejects malformed or duplicate entries', () => {
        for (const entries of [
            [{}],
            [entry, entry],
            [{ ...entry, items: [1] }],
            [{ ...entry, id: '../secret' }],
        ]) {
            expect(() => parseFolder({ title: 'Skills', intro: '', entries })).toThrow();
        }
    });

    it('rejects executable links and malformed roots', () => {
        expect(() => parseFolder(null)).toThrow();
        expect(() =>
            parseFolder({
                title: 'Contact',
                intro: '',
                entries: [{ ...entry, href: 'javascript:alert(1)' }],
            }),
        ).toThrow();
    });
});
