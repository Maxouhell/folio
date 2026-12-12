export const folders = [
    { id: 'profil', label: 'Profil', hint: 'Qui je suis' },
    { id: 'competences', label: 'Compétences', hint: 'Ma boîte à outils' },
    { id: 'experiences', label: 'Expériences', hint: 'Mon parcours' },
    { id: 'formations', label: 'Formations', hint: 'Mes fondations' },
    { id: 'contact', label: 'Contact', hint: 'On en parle ?' },
] as const;

export interface Entry {
    id: string;
    label: string;
    subtitle: string;
    paragraphs?: string[];
    items?: string[];
    href?: string;
}

export interface FolderData {
    title: string;
    intro: string;
    entries: Entry[];
}

export function parseFolder(value: unknown): FolderData {
    if (!value || typeof value !== 'object') {
        throw new Error('Invalid folder');
    }

    const data = value as Record<string, unknown>;
    const hasInvalidStructure =
        typeof data['title'] !== 'string' || typeof data['intro'] !== 'string';

    if (hasInvalidStructure || !Array.isArray(data['entries'])) {
        throw new Error('Invalid folder');
    }

    const ids = new Set<string>();

    for (const entry of data['entries']) {
        if (
            !entry ||
            typeof entry !== 'object' ||
            typeof entry.id !== 'string' ||
            !/^[a-z0-9-]+$/.test(entry.id) ||
            ids.has(entry.id) ||
            typeof entry.label !== 'string' ||
            typeof entry.subtitle !== 'string'
        ) {
            throw new Error('Invalid entry');
        }

        ids.add(entry.id);

        for (const key of ['items', 'paragraphs']) {
            const textItems = entry[key];

            if (
                textItems !== undefined &&
                (!Array.isArray(textItems) ||
                    !textItems.every((item: unknown) => typeof item === 'string'))
            ) {
                throw new Error('Invalid text');
            }
        }

        if (
            entry.href !== undefined &&
            (typeof entry.href !== 'string' || !entry.href.startsWith('https://'))
        ) {
            throw new Error('Invalid link');
        }
    }

    return value as FolderData;
}

export function nextIndex(current: number, direction: number, length: number): number {
    if (length <= 0) {
        return -1;
    }

    if (current < 0) {
        return direction < 0 ? length - 1 : 0;
    }

    return (current + direction + length) % length;
}

export function parentPath(url: string): string {
    const parts = url.split(/[?#]/)[0].split('/').filter(Boolean);

    return parts.length > 1 ? '/' + parts[0] : '/';
}
