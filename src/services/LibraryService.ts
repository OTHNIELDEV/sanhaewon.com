import { supabase } from '../lib/supabase';

export interface LibraryItem extends CalebLibrary2Item {
    views?: number;
}

interface Row {
    id: string;
    legacy_id: string | null;
    category: string;
    sub_category: string | null;
    title: string;
    content: string | null;
    video_link: string | null;
    wr_2: string | null;
    wr_4: string | null;
    source: 'static' | 'user';
}

const fromRow = (r: Row): LibraryItem => ({
    ID: r.legacy_id || r.id,
    Category: r.category,
    SubCategory: r.sub_category ?? '',
    Title: r.title,
    Content: r.content ?? '',
    VideoLink: r.video_link ?? '',
    wr_2: r.wr_2 ?? undefined,
    wr_4: r.wr_4 ?? undefined,
});

// Resolve a public ID (legacy or UUID) to the actual row UUID
async function resolveUuid(id: string): Promise<string | null> {
    const byLegacy = await supabase
        .from('library_items')
        .select('id')
        .eq('legacy_id', id)
        .maybeSingle();
    if (byLegacy.data) return (byLegacy.data as { id: string }).id;
    const byUuid = await supabase
        .from('library_items')
        .select('id')
        .eq('id', id)
        .maybeSingle();
    return byUuid.data ? (byUuid.data as { id: string }).id : null;
}

export const LibraryService = {
    getAll: async (): Promise<LibraryItem[]> => {
        // Supabase returns max 1000 rows by default; library has ~thousands → paginate
        const PAGE = 1000;
        const out: LibraryItem[] = [];
        for (let from = 0; ; from += PAGE) {
            const { data, error } = await supabase
                .from('library_items')
                .select('*')
                .order('created_at', { ascending: false })
                .range(from, from + PAGE - 1);
            if (error) throw error;
            const rows = (data ?? []) as Row[];
            out.push(...rows.map(fromRow));
            if (rows.length < PAGE) break;
        }
        return out;
    },

    getItemById: async (id: string): Promise<LibraryItem | undefined> => {
        const byLegacy = await supabase
            .from('library_items')
            .select('*')
            .eq('legacy_id', id)
            .maybeSingle();
        if (byLegacy.error) throw byLegacy.error;
        if (byLegacy.data) return fromRow(byLegacy.data as Row);

        const byUuid = await supabase
            .from('library_items')
            .select('*')
            .eq('id', id)
            .maybeSingle();
        if (byUuid.error) throw byUuid.error;
        return byUuid.data ? fromRow(byUuid.data as Row) : undefined;
    },

    addItem: async (item: Omit<LibraryItem, 'ID'>): Promise<LibraryItem> => {
        const { data, error } = await supabase
            .from('library_items')
            .insert({
                category: item.Category,
                sub_category: item.SubCategory || null,
                title: item.Title,
                content: item.Content || null,
                video_link: item.VideoLink || null,
                wr_2: item.wr_2 || null,
                wr_4: item.wr_4 || null,
                source: 'user',
            })
            .select('*')
            .single();
        if (error) throw error;
        return fromRow(data as Row);
    },

    updateItem: async (
        id: string,
        updates: Partial<LibraryItem>
    ): Promise<LibraryItem | null> => {
        const uuid = await resolveUuid(id);
        if (!uuid) return null;

        const patch: Record<string, unknown> = {};
        if ('Category' in updates) patch.category = updates.Category;
        if ('SubCategory' in updates) patch.sub_category = updates.SubCategory || null;
        if ('Title' in updates) patch.title = updates.Title;
        if ('Content' in updates) patch.content = updates.Content || null;
        if ('VideoLink' in updates) patch.video_link = updates.VideoLink || null;
        if ('wr_2' in updates) patch.wr_2 = updates.wr_2 || null;
        if ('wr_4' in updates) patch.wr_4 = updates.wr_4 || null;

        const { data, error } = await supabase
            .from('library_items')
            .update(patch)
            .eq('id', uuid)
            .select('*')
            .single();
        if (error) throw error;
        return fromRow(data as Row);
    },

    deleteItem: async (id: string): Promise<void> => {
        const uuid = await resolveUuid(id);
        if (!uuid) return;
        const { error } = await supabase.from('library_items').delete().eq('id', uuid);
        if (error) throw error;
    },

    count: async (): Promise<number> => {
        const { count, error } = await supabase
            .from('library_items')
            .select('id', { count: 'exact', head: true });
        if (error) throw error;
        return count ?? 0;
    },
};
