// Map keywords to image filenames
// The images should be in src/assets/images/covers/

import genesis from '../assets/images/covers/genesis.png';
import exodus from '../assets/images/covers/exodus.png';
import hebrews from '../assets/images/covers/hebrews.png';
import gospels from '../assets/images/covers/gospels.png';
import church from '../assets/images/covers/church.png';
import cross from '../assets/images/covers/cross.png';
import jordan from '../assets/images/covers/jordan.png';
import word from '../assets/images/covers/word.png';
// hero_main is used in CalebFlix.tsx directly

const COVER_MAP: Record<string, string> = {
    'genesis': genesis,
    'exodus': exodus,
    'hebrews': hebrews,
    'gospels': gospels,
    'church': church,
    'cross': cross,
    'jordan': jordan,
    'word': word,
};

// Fallback logic for unmapped series to avoid generic gradients if possible
// We can use 'word' or 'church' as a safe default for unknown series if desired, 
// strictly speaking returning null falls back to gradient. Only default if it makes sense.

export const getSeriesCover = (title: string): string | null => {
    const t = title.replace(/\s+/g, '').toLowerCase();

    // 1. Genesis / Creation
    if (t.includes('창세기') || t.includes('genesis') || t.includes('아브라함')) return COVER_MAP['genesis'];

    // 2. Exodus 
    if (t.includes('출애굽기') || t.includes('exodus') || t.includes('모세')) return COVER_MAP['exodus'];

    // 3. Hebrews / Tabernacle / Feasts
    if (t.includes('히브리서') || t.includes('레위기') || t.includes('절기') || t.includes('성막') || t.includes('제사')) return COVER_MAP['hebrews'];

    // 4. Gospels / Peter / Disciples
    if (t.includes('마태') || t.includes('마가') || t.includes('누가') || t.includes('요한') || t.includes('베드로') || t.includes('제자')) return COVER_MAP['gospels'];

    // 5. Jordan / Israel / History / Joshua
    if (t.includes('이스라엘') || t.includes('요단') || t.includes('가나안') || t.includes('여호수아') || t.includes('사사기') || t.includes('역사')) return COVER_MAP['jordan'];

    // 6. Church / Ecclesiology / Acts / Epistles
    if (t.includes('교회') || t.includes('사도행전') || t.includes('바울') || t.includes('형제') || t.includes('가정')) return COVER_MAP['church'];

    // 7. Cross / Jesus / Salvation / Gospel Message
    if (t.includes('예수') || t.includes('십자가') || t.includes('구원') || t.includes('복음') || t.includes('보혈') || t.includes('그리스도') || t.includes('거듭')) return COVER_MAP['cross'];

    // 8. Word / Bible / General Preaching / Psalms / Wisdom
    if (t.includes('성경') || t.includes('말씀') || t.includes('시편') || t.includes('잠언') || t.includes('깨닫') || t.includes('강해') || t.includes('시리즈')) return COVER_MAP['word'];

    // 9. Default Fallback? 
    // If it's a "Sermon Series", it likely fits "Word"
    // Let's use 'word' as a broad fallback for anything "sermon" related

    return COVER_MAP['word']; // Aggressive fallback to ensure "Image Everywhere"
};
