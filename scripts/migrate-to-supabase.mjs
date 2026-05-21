#!/usr/bin/env node
/**
 * One-shot migration: scripts/data/caleb_categorized_data.csv + seed sermons
 * into the Supabase tables created by 20260518000001_initial_schema.sql.
 *
 * Run with the SERVICE ROLE key (bypasses RLS) — never with the anon key.
 *
 * Required env (.env.local at project root):
 *   SUPABASE_URL=https://...supabase.co
 *     or VITE_SUPABASE_URL=https://...supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY=eyJ...
 *
 * Usage:
 *   node --env-file=.env.local scripts/migrate-to-supabase.mjs
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.join(__dirname, '..');
const CHUNK = 500;

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
    console.error('Missing SUPABASE_URL/VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env.');
    process.exit(1);
}
const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

// ---------------------------------------------------------------------------
// 1. library_items: parse scripts/data/caleb_categorized_data.csv
// ---------------------------------------------------------------------------
function parseCSV(content) {
    const rows = [];
    let currentCell = '';
    let currentRow = [];
    let inQuotes = false;

    for (let i = 0; i < content.length; i += 1) {
        const char = content[i];
        const nextChar = content[i + 1];

        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                currentCell += '"';
                i += 1;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            currentRow.push(currentCell.trim());
            currentCell = '';
        } else if ((char === '\n' || char === '\r') && !inQuotes) {
            if (currentCell || currentRow.length > 0) {
                currentRow.push(currentCell.trim());
                rows.push(currentRow);
            }
            currentRow = [];
            currentCell = '';
            if (char === '\r' && nextChar === '\n') i += 1;
        } else {
            currentCell += char;
        }
    }

    if (currentCell || currentRow.length > 0) {
        currentRow.push(currentCell.trim());
        rows.push(currentRow);
    }

    return rows;
}

async function readLibraryItems() {
    const file = path.join(PROJECT_ROOT, 'scripts', 'data', 'caleb_categorized_data.csv');
    let raw = await fs.readFile(file, 'utf8');
    if (raw.charCodeAt(0) === 0xfeff) raw = raw.slice(1);

    const parsed = parseCSV(raw);
    const headers = parsed[0].map((h) => h.trim().replace(/^\ufeff/, ''));
    return parsed.slice(1).map((row) => {
        const item = {};
        headers.forEach((header, index) => {
            item[header] = typeof row[index] === 'string' ? row[index].trim() : '';
        });
        return item;
    });
}

async function migrateLibrary() {
    const items = await readLibraryItems();
    console.log(`Library: parsed ${items.length} items`);

    const rows = items.map((it) => ({
        legacy_id: String(it.ID ?? ''),
        category: it.Category ?? '',
        sub_category: it.SubCategory ?? null,
        title: it.Title ?? '',
        content: it.Content ?? null,
        video_link: it.VideoLink ?? null,
        wr_2: it.wr_2 ?? null,
        wr_4: it.wr_4 ?? null,
        source: 'static',
    }));

    for (let i = 0; i < rows.length; i += CHUNK) {
        const chunk = rows.slice(i, i + CHUNK);
        const { error } = await supabase
            .from('library_items')
            .upsert(chunk, { onConflict: 'legacy_id' });
        if (error) throw new Error(`library_items chunk ${i}: ${error.message}`);
        process.stdout.write(`  upserted ${Math.min(i + CHUNK, rows.length)}/${rows.length}\r`);
    }
    console.log('\nLibrary: done.');
}

// ---------------------------------------------------------------------------
// 2. sermons: copy of PRELOADED_SERMONS_RAW from src/services/StorageService.ts
// ---------------------------------------------------------------------------
const PRELOADED_SERMONS_RAW = [
    { title: '이스라엘은 천국 징조용 별국', scripture: '히브리서 11:35', videoId: 'UC8DJwCdOmk', date: '2024.01' },
    { title: '우리가 부를 하나님 아들 이름', scripture: '마태복음 1:21,23', videoId: 'TsF0XJDifAM', date: '2023.12' },
    { title: '그러므로 주께서 친히 징조로 (下)', scripture: '이사야 7:10-14', videoId: '-UZsr0Bj36k', date: '2023.12' },
    { title: '그러므로 주께서 친히 징조로 (上)', scripture: '이사야 7:14', videoId: 'j-9rMJUgViE', date: '2023.12' },
    { title: '처녀가 잉태한 아들 - 임마누엘 (I)', scripture: '이사야 7:14', videoId: 'QxluMmdGeyM', date: '2023.12' },
    { title: '예수는 화평천국 화목제물 (VI)', scripture: '에베소서 2:16-18', videoId: 'VMxjMIH8SQ0', date: '2023.11' },
    { title: '예루살렘, 사마리아, 이방인 길 (V)', scripture: '마태복음 10:5-6', videoId: 'DEetqw_HDXI', date: '2023.11' },
    { title: '이렇게한즉 아버지의 아들이 (IV)', scripture: '마태복음 5:38', videoId: '5r4oJqut9aU', date: '2023.11' },
    { title: '이스라엘 집에 집착하신 이유 (II)', scripture: '마태복음 10:5-6', videoId: '_Adb-eX2zF8', date: '2023.11' },
    { title: '회개할 것 없던 자들로 회개케 (III)', scripture: '마태복음 5:17-18', videoId: 'icad9SGmgP0', date: '2024.01' },
    { title: '예수께서 어찌 식구로 불화하게 (I)', scripture: '마태복음 10:34-36', videoId: 'b6Hk654470w', date: '2023.12' },
    { title: '새 언약 하셨으니 그 첫 것은 (II)', scripture: '히브리서 8:10', videoId: 'D1tcYVu2DL4', date: '2023.12' },
    { title: '새 언약 하셨으니 그 첫 것은 (I)', scripture: '히브리서 8:10', videoId: 'Wh6LlMB4_wk', date: '2023.12' },
    { title: '이삭, 야곱, 요셉 믿음을 말함 (IV)', scripture: '히브리서 11:21-22', videoId: '34_T4pnuK-M', date: '2023.11' },
    { title: '이삭, 야곱, 요셉 믿음을 말함 (III)', scripture: '히브리서 11:20-22', videoId: 'xBgFHTUDg5I', date: '2023.11' },
    { title: '이삭, 야곱, 요셉 믿음을 말함 (II)', scripture: '히브리서 11:20-22', videoId: 'LXEhN2nqLns', date: '2023.11' },
    { title: '이삭, 야곱, 요셉 믿음을 말함 (I)', scripture: '히브리서 11:20-22', videoId: 'BpKE8AkoMEI', date: '2023.11' },
    { title: '최고한 법 시리즈 부록 안식일 안식은 왜,어떻게', scripture: '출애굽기 20:8-11', videoId: 'L8jOyU7PIfo', date: '2023.10' },
    { title: '최고한 법 #4 자유하는 율법 (나)', scripture: '누가복음 10:25-29', videoId: 'o22wppYc5cU', date: '2023.10' },
    { title: '최고한 법 #3 자유하는 율법 (가)', scripture: '야고보서 2:8-13', videoId: '-OSum0f--yo', date: '2023.10' },
    { title: '자유하는 율법 #2 최고한 법 (나)', scripture: '마태복음 19:16-22', videoId: 'qj1XK2erKNE', date: '2023.10' },
    { title: '자유하는 율법 #1 최고한 법 (가)', scripture: '야고보서 2:8-9', videoId: 'WIGxZZyfWaw', date: '2023.10' },
    { title: '정작 율법 계명이 정죄하는 것은', scripture: '출애굽기 21:22-25', videoId: 'zwcKwpvFMkE', date: '2023.09' },
    { title: '바로가 강퍅하여 진 것은', scripture: '출애굽기 9:12', videoId: 'ajZhSX90n68', date: '2023.09' },
    { title: '감사는 멈추인 태라도 연다', scripture: '창세기 29:31-35', videoId: 'tKtL7UbOH-Q', date: '2023.09' },
    { title: '성령이 교회에 하시는 말씀 듣는가 (2-2)', scripture: '요한계시록 1:13-16', videoId: 'McNyaFtxZ0o', date: '2023.09' },
    { title: '흩어놓은 짝 제자리 모여 참뜻 (2-1)', scripture: '이사야 11:6-9', videoId: '114eqt_3GGw', date: '2023.09' },
    { title: '하나님 앞 아브라함, 결이 다른 다윗 (1-2)', scripture: '창세기 12:7-8', videoId: 'cj8N0eK4m9I', date: '2023.08' },
    { title: '모든 선지자 짝경 지금은 모을 때다 (1-1)', scripture: '이사야 34-16', videoId: 'tqY9ht80n2E', date: '2023.08' },
    { title: '저는 내게 관계할 것이 없으니', scripture: '요한복음 14:30-31', videoId: 'zMVWF3pXrrI', date: '2023.08' },
    { title: '뜻이 하늘에서 이룬 것 같이(6) 땅에서도 B', scripture: '마태복음 26:37-39', videoId: 'ofkmIs_wkjM', date: '2023.08' },
    { title: '뜻이 하늘에서 이룬 것 같이(5) 땅에서도 A', scripture: '스가랴 13:7', videoId: 'gn7IrmU3pzk', date: '2023.08' },
    { title: '뜻이 하늘에서 이룬 것 같이(4) 모친마리아 B', scripture: '마태복음 1:16', videoId: 'QjS30qyz7-8', date: '2023.07' },
    { title: '뜻이 하늘에서 이룬 것 같이(3) 모친마리아 A', scripture: '요한복음 19:25-27', videoId: 'QFXkBYidA3s', date: '2023.07' },
    { title: '부활의 교회, 부활 부활 하였더니', scripture: '요한복음 11:21-27', videoId: 'agNQqCytI9M', date: '2023.07' },
    { title: '뜻이 하늘에서 이룬 것 같이(2) 시몬 베드로 B', scripture: '요한복음 21:1', videoId: '5O8wDhrEI6k', date: '2023.07' },
    { title: '뜻이 하늘에서 이룬 것 같이(1) 시몬 베드로 A', scripture: '마태복음 26:72-75', videoId: 'Hc5PtYyCqGU', date: '2023.07' },
    { title: '그리스도 몸 단번 드리심의 진실', scripture: '히브리서 10:10', videoId: 'tAyQinq68cA', date: '2022.12' },
    { title: '죄 있고는 천국 형제 불가하다', scripture: '마태복음 18:15-17', videoId: 'UimFuWTCkCw', date: '2022.12' },
    { title: '붙잡힌 여인과 돌든 자 메시지', scripture: '요한복음 8:4-5', videoId: 'GQbtoADDcFU', date: '2022.12' },
    { title: '다윗의 회개와 그 합당한 열매', scripture: '사무엘하 12:13-14', videoId: 'Znpqr6zMqlg', date: '2022.12' },
    { title: '달린 예수 곁 두 행악자 메시지', scripture: '마태복음 3:2', videoId: 'yDlyuC9neU8', date: '2022.11' },
    { title: '내가 문 밖에 서서 두드리노니', scripture: '요한계시록 3:20', videoId: '2PSEVhZIRCY', date: '2023.04' },
    { title: '하나님 독생자 이제도 계시고', scripture: '요한계시록 1:8', videoId: '38P6-CDqyWc', date: '2023.04' },
    { title: '예수 다 이루었다에 담긴 뜻', scripture: '요한복음 17:4-5', videoId: 'QIRLhiGRVtM', date: '2023.04' },
    { title: '하나님 독생자 전에도 계시고', scripture: '요한계시록 1:2', videoId: 'IQs9ZJ338hE', date: '2023.04' },
    { title: '이 명절에는 아직 이니라', scripture: '요한복음 7:6-9', videoId: 'NF_rIjUFPBE', date: '2023.04' },
    { title: '이스라엘은 천국 징조용 별국', scripture: '히브리서 11:35', videoId: 'VMCohXsumXE', date: '2023.04' },
    { title: '우리가 부를 하나님 아들 이름', scripture: '마태복음 1:21,23', videoId: '4Kf3fPeWeNM', date: '2023.03' },
    { title: '그러므로 주께서 친히 징조로 (下)', scripture: '이사야 7:10-14', videoId: 'vRVGkbJ5c-w', date: '2023.03' },
    { title: '그러므로 주께서 친히 징조로 (上)', scripture: '이사야 7:14', videoId: 'dqvwWVAdaUU', date: '2023.03' },
    { title: '처녀가 잉태한 아들 - 임마누엘', scripture: '이사야 7:14', videoId: 'BQPiDLctiZs', date: '2023.03' },
    { title: '요나서는 십자가 예수서였다', scripture: '누가복음 11:29-30', videoId: 'rMmSrUE2drs', date: '2023.03' },
    { title: '아버지 내 영혼을 부탁하나이다', scripture: '누가복음 23:46', videoId: 'g5fxymblCj0', date: '2023.03' },
    { title: "'다 이루었다'시고 돌아가셨음", scripture: '요한복음 19:30', videoId: 'byw0l0Q-hlM', date: '2023.03' },
    { title: '주권 도전에 엄격하신 하나님 (2)', scripture: '출애굽기 32:26-27', videoId: 'iOatVA5t034', date: '2023.03' },
    { title: '주권 도전에 엄격하신 하나님 (1)', scripture: '출애굽기 32:26-27', videoId: '1MmMBJMKHIs', date: '2023.03' },
    { title: '당신 사랑에 질투 강하신 하나님 (2)', scripture: '출애굽기 32:30', videoId: 'PU-WsgW1Umc', date: '2023.03' },
    { title: '당신 사랑에 질투 강하신 하나님 (1)', scripture: '출애굽기 32:30', videoId: 'ERvGdLpl0nU', date: '2023.03' },
    { title: '예수, 변화산 모세력 취하여', scripture: '마태복음 27:46', videoId: 'hUrHtiXNOHE', date: '2023.02' },
    { title: '변화산 엘리야는 충격이었다', scripture: '마태복음 12:39', videoId: 'rtj2lNH6XZk', date: '2023.02' },
    { title: '이는 성령을 한량없이 주심이라', scripture: '요한복음 3:31-34', videoId: 'cRNQrnsGQNU', date: '2023.02' },
    { title: '삯군에게 제 양은 없는 것이다', scripture: '요한복음 10:11-15', videoId: 'SOvtWctwtps', date: '2023.02' },
    { title: '나를 나보다 주께서 아시나이다', scripture: '요한복음 13:36-38', videoId: 'aAF5RtZKASA', date: '2023.02' },
    { title: '하나님이 정확히 알 수 없는 일', scripture: '출애굽기 4:8-9', videoId: 'VleoIaeE_NE', date: '2023.02' },
    { title: '광야 십계명 그 배경과 까닭 2', scripture: '말라기 2:15', videoId: '_LdE66tK87w', date: '2023.02' },
    { title: '하나님 여호와의 안식일인즉', scripture: '출애굽기 20:8-10', videoId: 'GICkLnHNNYo', date: '2023.01' },
    { title: '광야 십계명 그 배경과 까닭', scripture: '요한복음 3:16', videoId: 'hgwwT1gxr0g', date: '2023.01' },
    { title: '십계 그 둘째도 첫째와 같다(2)', scripture: '레위기 19:11-12', videoId: 'T0evh2_WOwk', date: '2023.01' },
    { title: '십계 그 둘째도 첫째와 같다', scripture: '레위기 19:1-3', videoId: 'gHNPDfi5gWI', date: '2023.01' },
    { title: '강령 안에서의 제2계명은', scripture: '출애굽기 20:4-5', videoId: 'hNbTaZgcfRU', date: '2023.01' },
    { title: '십계를 그 강령과 무관하게 보면', scripture: '출애굽기 20:5-6', videoId: 'buJnZTWnmCE', date: '2023.01' },
    { title: '죄를 그 3,4대로 갚게 한 것은', scripture: '출애굽기 20:5-6', videoId: 'lupBSYfFwCo', date: '2023.01' },
    { title: '성경이 교회를 이렇게 말한다#4', scripture: '고린도전서 11:17-26', videoId: 'h8dR3LuAwFs', date: '2023.10' },
    { title: '성경이 교회를 이렇게 말한다#3', scripture: '고린도전서 12:28-31', videoId: 'kJcTL1l9gcQ', date: '2023.10' },
    { title: '성경이 교회를 이렇게 말한다#2', scripture: '고린도전서 12:4-11', videoId: 'MfJLeSgEVjw', date: '2023.10' },
    { title: '성경이 교회를 이렇게 말한다#1', scripture: '고린도전서 10:1-12', videoId: 'JUjV-fZC9Co', date: '2023.10' },
    { title: '아브라함 믿음을 말함(III)', scripture: '히브리서 11:8-10', videoId: 'zciKBYwmFpU', date: '2023.06' },
    { title: '아브라함 믿음을 말함', scripture: '히브리서 11:17-19', videoId: 'QLglsWCS20M', date: '2023.05' },
    { title: '알고보니 기록된 바와 같더라', scripture: '요한복음 12:12-15', videoId: 'x8zDw8IYbjY', date: '2023.05' },
    { title: '네 부모를 공경하라 그리하면(II)', scripture: '출애굽기 20:12', videoId: 'B5lVw4ys6jo', date: '2023.05' },
    { title: '마땅히 행하면 복 있으리라', scripture: '요한복음 13:15-17', videoId: 'KVWc6LGp_RQ', date: '2023.05' },
    { title: '거기서 그들을 시험하실 쌔', scripture: '출애굽기 15:22-26', videoId: 'E2d7H_dIFMU', date: '2023.02' },
    { title: '징계는 최고한 구원인데..(2)', scripture: '베드로전서 4:17-19', videoId: 'c9t2fnCBj-4', date: '2023.02' },
    { title: '영접하는 자는 곧 그 이름을 믿는 자', scripture: '요한복음 3:35-36', videoId: 'JfAd3M7QDt0', date: '2023.02' },
    { title: '너희가 나를 찾는 까닭은', scripture: '요한복음 6:24-26', videoId: 'BVbP4xHmc8w', date: '2023.02' },
    { title: '재앙이 \'여호와 표징\'일찐대', scripture: '출애굽기 10:1-2', videoId: 'MLkt624WGgY', date: '2023.01' },
];

const BOOK_PREFIXES = [
    ['창', '창세기'], ['출', '출애굽기'], ['레', '레위기'], ['민', '민수기'], ['신', '신명기'],
    ['수', '여호수아'], ['삿', '사사기'], ['룻', '룻기'], ['삼상', '사무엘상'], ['삼하', '사무엘하'],
    ['왕상', '열왕기상'], ['왕하', '열왕기하'], ['대상', '역대상'], ['대하', '역대하'],
    ['에', '에스라'], ['느', '느헤미야'], ['욥', '욥기'], ['시', '시편'], ['잠', '잠언'],
    ['전', '전도서'], ['아', '아가'], ['사', '이사야'], ['렘', '예레미야'], ['애', '예레미야애가'],
    ['겔', '에스겔'], ['단', '다니엘'], ['호', '호세아'], ['욜', '요엘'], ['암', '아모스'],
    ['오', '오바댜'], ['욘', '요나'], ['미', '미가'], ['나', '나훔'], ['합', '하박국'],
    ['습', '스바냐'], ['학', '학개'], ['슥', '스가랴'], ['말', '말라기'],
    ['마태', '마태복음'], ['마', '마태복음'], ['마가', '마가복음'], ['막', '마가복음'],
    ['누가', '누가복음'], ['눅', '누가복음'], ['요한복음', '요한복음'], ['요', '요한복음'],
    ['사도', '사도행전'], ['행', '사도행전'], ['롬', '로마서'], ['고전', '고린도전서'],
    ['고후', '고린도후서'], ['갈', '갈라디아서'], ['엡', '에베소서'], ['빌레', '빌레몬서'],
    ['빌', '빌립보서'], ['골', '골로새서'], ['살전', '데살로니가전서'], ['살후', '데살로니가후서'],
    ['딤전', '디모데전서'], ['딤후', '디모데후서'], ['딛', '디도서'], ['몬', '빌레몬서'],
    ['히', '히브리서'], ['약', '야고보서'], ['야', '야고보서'], ['벧전', '베드로전서'],
    ['벧후', '베드로후서'], ['요일', '요한1서'], ['요이', '요한2서'], ['요삼', '요한3서'],
    ['유', '유다서'], ['계', '요한계시록'],
];

function getBook(scripture) {
    const s = scripture.trim();
    for (const [pfx, book] of BOOK_PREFIXES) {
        if (s.startsWith(pfx)) return book;
    }
    return '기타';
}

const CATEGORIES = ['예배', '가정', '회개', '언약', '성탄'];

async function migrateSermons() {
    const rows = PRELOADED_SERMONS_RAW.map((it, idx) => ({
        id: idx + 1,
        title: it.title,
        date: it.date,
        scripture: it.scripture,
        summary: `${it.title} | ${it.scripture} | 이갈렙 목사`,
        video_id: it.videoId,
        year: parseInt(it.date.split('.')[0], 10),
        category: CATEGORIES[idx % CATEGORIES.length],
        book: getBook(it.scripture),
    }));

    const { error } = await supabase
        .from('sermons')
        .upsert(rows, { onConflict: 'id' });
    if (error) throw new Error(`sermons upsert: ${error.message}`);
    console.log(`Sermons: upserted ${rows.length} rows.`);
}

// ---------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------
try {
    await migrateLibrary();
    await migrateSermons();
    console.log('\n✓ Migration complete.');
} catch (err) {
    console.error('\n✗ Migration failed:', err.message);
    process.exit(1);
}
