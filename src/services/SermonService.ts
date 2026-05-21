import { supabase } from '../lib/supabase';

export interface Sermon {
    id: number;
    title: string;
    date: string;
    scripture: string;
    summary: string;
    videoId: string;
    year: number;
    category: string;
    book: string;
}

interface SermonRow {
    id: number;
    title: string;
    date: string;
    scripture: string;
    summary: string | null;
    video_id: string;
    year: number;
    category: string | null;
    book: string | null;
}

const fromRow = (r: SermonRow): Sermon => ({
    id: r.id,
    title: r.title,
    date: r.date,
    scripture: r.scripture,
    summary: r.summary ?? '',
    videoId: r.video_id,
    year: r.year,
    category: r.category ?? '',
    book: r.book ?? '',
});

const BOOK_ORDER = [
    '창세기', '출애굽기', '레위기', '민수기', '신명기', '여호수아', '사사기', '룻기',
    '사무엘상', '사무엘하', '열왕기상', '열왕기하', '역대상', '역대하', '에스라', '느헤미야',
    '에스더', '욥기', '시편', '잠언', '전도서', '아가', '이사야', '예레미야', '예레미야애가',
    '에스겔', '다니엘', '호세아', '요엘', '아모스', '오바댜', '요나', '미가', '나훔', '하박국',
    '스바냐', '학개', '스가랴', '말라기', '마태복음', '마가복음', '누가복음', '요한복음',
    '사도행전', '로마서', '고린도전서', '고린도후서', '갈라디아서', '에베소서', '빌립보서',
    '골로새서', '데살로니가전서', '데살로니가후서', '디모데전서', '디모데후서', '디도서',
    '빌레몬서', '히브리서', '야고보서', '베드로전서', '베드로후서', '요한1서', '요한2서',
    '요한3서', '유다서', '요한계시록',
];

export const SermonService = {
    getThumbnailUrl: (videoId: string) => `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,

    getSermons: async (filter?: {
        query?: string;
        year?: string;
        category?: string;
        startDate?: string;
        endDate?: string;
        scripture?: string;
        book?: string;
        page?: number;
        limit?: number;
    }): Promise<{ sermons: Sermon[]; total: number }> => {
        let q = supabase.from('sermons').select('*', { count: 'exact' });

        if (filter?.query) {
            const safe = filter.query.replace(/[%,]/g, '');
            q = q.or(
                `title.ilike.%${safe}%,scripture.ilike.%${safe}%,summary.ilike.%${safe}%`
            );
        }
        if (filter?.year === '1980s') q = q.gte('year', 1980).lt('year', 1990);
        else if (filter?.year === '1990s') q = q.gte('year', 1990).lt('year', 2000);
        else if (filter?.year === '2000s') q = q.gte('year', 2000).lt('year', 2010);
        if (filter?.category && filter.category !== '전체')
            q = q.ilike('category', `%${filter.category}%`);
        if (filter?.book && filter.book !== '전체') q = q.eq('book', filter.book);
        if (filter?.startDate) q = q.gte('date', filter.startDate);
        if (filter?.endDate) q = q.lte('date', filter.endDate);
        if (filter?.scripture) q = q.ilike('scripture', `%${filter.scripture}%`);

        q = q.order('date', { ascending: false });

        if (filter?.page && filter?.limit) {
            const start = (filter.page - 1) * filter.limit;
            q = q.range(start, start + filter.limit - 1);
        }

        const { data, count, error } = await q;
        if (error) throw error;
        return {
            sermons: (data ?? []).map((r) => fromRow(r as SermonRow)),
            total: count ?? 0,
        };
    },

    getAvailableBooks: async (): Promise<string[]> => {
        const { data, error } = await supabase
            .from('sermons')
            .select('book')
            .not('book', 'is', null);
        if (error) throw error;
        const books = Array.from(
            new Set(
                (data ?? [])
                    .map((r) => (r as { book: string | null }).book)
                    .filter((b): b is string => !!b && b !== '기타' && b !== '사도신경')
            )
        );
        return books.sort((a, b) => {
            const ia = BOOK_ORDER.indexOf(a);
            const ib = BOOK_ORDER.indexOf(b);
            if (ia !== -1 && ib !== -1) return ia - ib;
            return a.localeCompare(b);
        });
    },

    getSermonById: async (id: number): Promise<Sermon | undefined> => {
        const { data, error } = await supabase
            .from('sermons')
            .select('*')
            .eq('id', id)
            .maybeSingle();
        if (error) throw error;
        return data ? fromRow(data as SermonRow) : undefined;
    },

    getRelatedSermons: async (currentId: number): Promise<Sermon[]> => {
        const cur = await SermonService.getSermonById(currentId);
        if (cur?.book) {
            const { data, error } = await supabase
                .from('sermons')
                .select('*')
                .neq('id', currentId)
                .eq('book', cur.book)
                .limit(3);
            if (error) throw error;
            if (data && data.length > 0) return data.map((r) => fromRow(r as SermonRow));
        }
        const { data, error } = await supabase
            .from('sermons')
            .select('*')
            .neq('id', currentId)
            .limit(3);
        if (error) throw error;
        return (data ?? []).map((r) => fromRow(r as SermonRow));
    },

    // --- Admin operations (RLS-gated to admin role) ---

    saveSermon: async (sermon: Omit<Sermon, 'id'> & { id?: number }): Promise<Sermon> => {
        const row = {
            title: sermon.title,
            date: sermon.date,
            scripture: sermon.scripture,
            summary: sermon.summary || null,
            video_id: sermon.videoId,
            year: sermon.year,
            category: sermon.category || null,
            book: sermon.book || null,
        };
        if (sermon.id) {
            const { data, error } = await supabase
                .from('sermons')
                .update(row)
                .eq('id', sermon.id)
                .select('*')
                .single();
            if (error) throw error;
            return fromRow(data as SermonRow);
        }
        const { data, error } = await supabase
            .from('sermons')
            .insert(row)
            .select('*')
            .single();
        if (error) throw error;
        return fromRow(data as SermonRow);
    },

    deleteSermon: async (id: number): Promise<void> => {
        const { error } = await supabase.from('sermons').delete().eq('id', id);
        if (error) throw error;
    },

    count: async (): Promise<number> => {
        const { count, error } = await supabase
            .from('sermons')
            .select('id', { count: 'exact', head: true });
        if (error) throw error;
        return count ?? 0;
    },
};
