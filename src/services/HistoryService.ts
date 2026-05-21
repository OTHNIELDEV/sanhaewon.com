import { supabase } from '../lib/supabase';

interface Row {
    id: string;
    user_id: string;
    content_id: string;
    content_type: 'sermon' | 'caleb_library';
    title: string;
    watched_at: string;
    last_position: number;
    duration: number | null;
    completed: boolean;
}

const fromRow = (r: Row): HistoryItem => ({
    id: r.id,
    userId: r.user_id,
    contentId: r.content_id,
    contentType: r.content_type,
    title: r.title,
    watchedAt: r.watched_at,
    lastPosition: r.last_position,
    duration: r.duration ?? undefined,
    completed: r.completed,
});

export const HistoryService = {
    getHistory: async (userId: string): Promise<HistoryItem[]> => {
        const { data, error } = await supabase
            .from('watch_history')
            .select('*')
            .eq('user_id', userId)
            .order('watched_at', { ascending: false });
        if (error) throw error;
        return (data ?? []).map((r) => fromRow(r as Row));
    },

    addToHistory: async (
        userId: string,
        item: { contentId: string; contentType: 'caleb_library' | 'sermon'; title: string }
    ): Promise<void> => {
        const { error } = await supabase.from('watch_history').upsert(
            {
                user_id: userId,
                content_id: item.contentId,
                content_type: item.contentType,
                title: item.title,
                watched_at: new Date().toISOString(),
            },
            { onConflict: 'user_id,content_id,content_type' }
        );
        if (error) throw error;
    },

    removeFromHistory: async (historyId: string): Promise<void> => {
        const { error } = await supabase.from('watch_history').delete().eq('id', historyId);
        if (error) throw error;
    },

    clearUserHistory: async (userId: string): Promise<void> => {
        const { error } = await supabase.from('watch_history').delete().eq('user_id', userId);
        if (error) throw error;
    },

    updateProgress: async (
        userId: string,
        contentId: string,
        position: number,
        duration: number
    ): Promise<void> => {
        const completed = duration > 0 && position / duration > 0.9;
        const { error } = await supabase
            .from('watch_history')
            .update({
                last_position: Math.floor(position),
                duration: Math.floor(duration),
                completed,
            })
            .eq('user_id', userId)
            .eq('content_id', contentId);
        if (error) throw error;
    },
};
