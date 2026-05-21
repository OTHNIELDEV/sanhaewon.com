import pandas as pd
import os
import re

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILE_PATH = os.path.join(BASE_DIR, 'scripts', 'data', 'caleb_categorized_data.csv')

def check_links():
    print(f"Loading {FILE_PATH}...")
    try:
        df = pd.read_csv(FILE_PATH, encoding='utf-8-sig', low_memory=False)
    except Exception as e:
        print(f"Error loading CSV: {e}")
        return

    print(f"Total rows: {len(df)}")
    
    # Ensure VideoLink column exists
    if 'VideoLink' not in df.columns:
        print("Error: 'VideoLink' column not found.")
        print(f"Columns found: {df.columns.tolist()}")
        return

    broken_links = []
    
    for index, row in df.iterrows():
        link = str(row['VideoLink']).strip()
        title = row['Title']
        item_id = row['ID']
        
        if pd.isna(row['VideoLink']) or link == '' or link.lower() == 'nan':
            # Missing link
            broken_links.append({
                'row': index + 2, # +2 for header and 0-index
                'id': item_id,
                'title': title,
                'issue': 'Missing Link'
            })
        elif not link.startswith('http'):
            # Invalid link
            broken_links.append({
                'row': index + 2,
                'id': item_id,
                'title': title,
                'issue': f"Invalid Format: {link[:50]}..."
            })
            
    print(f"Found {len(broken_links)} items with link issues.")
    
    if len(broken_links) > 0:
        # Save to detailed report
        report_path = os.path.join(BASE_DIR, 'broken_links_report.csv')
        pd.DataFrame(broken_links).to_csv(report_path, index=False, encoding='utf-8-sig')
        print(f"Detailed report saved to: {report_path}")
        
        # Preview
        print("\nPreview of issues:")
        for item in broken_links[:5]:
            print(f"[{item['id']}] {item['title']} -> {item['issue']}")

if __name__ == "__main__":
    check_links()
