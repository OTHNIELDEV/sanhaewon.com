export { };

declare global {
    interface CalebLibrary2Item {
        ID: string;
        Category: string;
        SubCategory: string;
        Title: string;
        Content: string;
        VideoLink: string;
        wr_2?: string;
        wr_4?: string;
    }

    interface HistoryItem {
        id: string;              // Unique Record ID (UUID)
        userId: string;          // Link to User
        contentId: string;       // Link to Library Item ID or Sermon ID
        contentType: 'caleb_library' | 'sermon';
        title: string;           // Cached title to avoid complex lookups on display
        watchedAt: string;       // ISO Date
        lastPosition: number;    // Timestamp in seconds (for resume)
        duration?: number;       // Total duration in seconds
        completed: boolean;      // If watched > 90%
    }
}
