import { getSeriesCover } from './coverMapper';

export interface SeriesGroup {
    seriesTitle: string;
    id: string; // generated from title
    color: string; // Tailwind class string for gradient
    coverImage?: string; // Optional cover image path
    episodes: CalebLibrary2Item[];
}

const GRADIENTS = [
    'linear-gradient(135deg, #1a2a6c, #b21f1f, #fdbb2d)',
    'linear-gradient(135deg, #000046, #1cb5e0)',
    'linear-gradient(135deg, #0f2027, #203a43, #2c5364)',
    'linear-gradient(135deg, #373b44, #4286f4)',
    'linear-gradient(135deg, #F00000, #DC281E)',
    'linear-gradient(135deg, #8E2DE2, #4A00E0)',
    'linear-gradient(135deg, #000428, #004e92)',
    'linear-gradient(135deg, #43cea2, #185a9d)',
    'linear-gradient(135deg, #ffb347, #ffcc33)',
    'linear-gradient(135deg, #D31027, #EA384D)',
    'linear-gradient(135deg, #283048, #859398)',
    'linear-gradient(135deg, #000000, #434343)',
];

const getRandomGradient = (seed: string) => {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % GRADIENTS.length;
    return GRADIENTS[index];
};

const cleanTitle = (title: string): string => {
    // 1. Remove common prefixes/suffixes like "1강", "01", "(1)", "[1]"
    // 2. Remove special chars
    // 3. Trim

    let cleaned = title;

    // Remove "n강" or "no.n" or "n." pattern
    cleaned = cleaned.replace(/(\s|^)\d+강(\s|$)/g, ' ');
    cleaned = cleaned.replace(/(\s|^)no\.?\s?\d+(\s|$)/gi, ' ');
    cleaned = cleaned.replace(/(\s|^)#?\d+(\s|$)/g, ' ');

    // Remove parenthesized numbers (1) [1] <1>
    cleaned = cleaned.replace(/[\(\[\<]\d+[\)\]\>]/g, ' ');

    // Remove just numbers at the end of string if they look like episode numbers
    cleaned = cleaned.replace(/\s\d+$/, '');

    return cleaned.trim();
};

export const groupVideosBySeries = (items: CalebLibrary2Item[]): SeriesGroup[] => {
    const groups: Record<string, CalebLibrary2Item[]> = {};

    items.forEach(item => {
        if (!item.Title) return;

        // Strategy: 
        // 1. Normalize title for grouping
        const baseTitle = cleanTitle(item.Title);

        if (baseTitle.length < 2) return; // Too short to be a series title

        if (!groups[baseTitle]) {
            groups[baseTitle] = [];
        }
        groups[baseTitle].push(item);
    });

    // Convert to array and filter single items
    const seriesList: SeriesGroup[] = Object.entries(groups)
        .filter(([_, groupItems]) => groupItems.length >= 2)
        .map(([title, groupItems]) => {
            // Sort episodes: Try to extract number from original title, or sort by ID
            const sortedEpisodes = [...groupItems].sort((a, b) => {
                // Heuristic: Extract first number found in title
                const numA = parseInt(a.Title.replace(/\D/g, '') || '0');
                const numB = parseInt(b.Title.replace(/\D/g, '') || '0');

                if (numA !== numB) return numA - numB; // Ascending order
                return a.Title.localeCompare(b.Title);
            });

            return {
                seriesTitle: title,
                id: btoa(unescape(encodeURIComponent(title))).replace(/=/g, '').toLowerCase(), // browser compatible base64
                color: getRandomGradient(title),
                coverImage: getSeriesCover(title) || undefined,
                episodes: sortedEpisodes
            };
        });

    return seriesList.sort((a, b) => b.episodes.length - a.episodes.length); // Most episodes first
};
