import pandas as pd
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE_FILE = os.path.join(BASE_DIR, 'scripts', 'data', 'caleb_full_extracted_data.csv')
TARGET_FILE = os.path.join(BASE_DIR, 'scripts', 'data', 'caleb_categorized_data.csv')

def investigate_missing():
    print("Loading files...")
    df_source = pd.read_csv(SOURCE_FILE, encoding='utf-8-sig', low_memory=False)
    df_target = pd.read_csv(TARGET_FILE, encoding='utf-8-sig', low_memory=False)

    # Ensure string IDs
    df_source['wr_id'] = df_source['wr_id'].astype(str)
    df_target['ID'] = df_target['ID'].astype(str)

    # Find IDs in target with missing wr_2
    missing_mask = df_target['wr_2'].isna() | (df_target['wr_2'] == '')
    missing_ids = df_target[missing_mask]['ID'].tolist()
    
    print(f"Items with missing wr_2 in Target: {len(missing_ids)}")

    if len(missing_ids) == 0:
        print("No missing data.")
        return

    # Check source for these IDs
    source_subset = df_source[df_source['wr_id'].isin(missing_ids)]
    
    print(f"Found {len(source_subset)} corresponding items in Source.")
    
    # Check if source has wr_2 for these
    has_source_data = source_subset[source_subset['wr_2'].notna() & (source_subset['wr_2'] != '')]
    
    print(f"Of these, {len(has_source_data)} items actually have data in Source.")
    
    if len(has_source_data) > 0:
        print("Sample of items that HAVE data in source but are missing in target:")
        print(has_source_data[['wr_id', 'wr_2']].head())
    else:
        print("None of the missing items have data in the source file.")
        
    # Save the missing IDs to a file for review
    if len(missing_ids) > 0:
        missing_df = df_target[missing_mask]
        output_path = os.path.join(BASE_DIR, 'missing_scripture_items.csv')
        missing_df.to_csv(output_path, index=False, encoding='utf-8-sig')
        print(f"Saved {len(missing_df)} items with missing scripture to: {output_path}")

if __name__ == "__main__":
    investigate_missing()
