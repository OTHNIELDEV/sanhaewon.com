import pandas as pd
import os

# Define file paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE_FILE = os.path.join(BASE_DIR, 'scripts', 'data', 'caleb_full_extracted_data.csv')
TARGET_FILE = os.path.join(BASE_DIR, 'scripts', 'data', 'caleb_categorized_data.csv')

def migrate_data():
    print(f"Loading source: {SOURCE_FILE}")
    print(f"Loading target: {TARGET_FILE}")

    # Load CSVs
    # Note: encoding might be utf-8-sig based on key headers like ﻿wr_id
    try:
        df_source = pd.read_csv(SOURCE_FILE, encoding='utf-8-sig')
    except:
        df_source = pd.read_csv(SOURCE_FILE, encoding='utf-8')

    try:
        df_target = pd.read_csv(TARGET_FILE, encoding='utf-8-sig')
    except:
        df_target = pd.read_csv(TARGET_FILE, encoding='utf-8')

    print(f"Source columns: {df_source.columns.tolist()}")
    print(f"Target columns: {df_target.columns.tolist()}")

    # Ensure ID columns are strings to match effectively
    df_source['wr_id'] = df_source['wr_id'].astype(str)
    df_target['ID'] = df_target['ID'].astype(str)

    # Create a dictionary for quick lookup from Source
    # We need wr_content, wr_2, wr_4 mapped by wr_id
    source_map = df_source.set_index('wr_id')[['wr_content', 'wr_2', 'wr_4']].to_dict('index')

    # Update Target DataFrame
    # We will iterate and update content, and append new columns wr_2, wr_4
    
    # Initialize new columns if they don't exist
    if 'wr_2' not in df_target.columns:
        df_target['wr_2'] = ""
    if 'wr_4' not in df_target.columns:
        df_target['wr_4'] = ""

    updated_count = 0
    
    for index, row in df_target.iterrows():
        item_id = row['ID']
        if item_id in source_map:
            src_data = source_map[item_id]
            
            # Update Content (wr_content)
            # User instruction: "HTML 제거없이 복사하고" (Copy without removing HTML)
            if pd.notna(src_data['wr_content']):
                df_target.at[index, 'Content'] = src_data['wr_content']
            
            # Update wr_2
            if pd.notna(src_data['wr_2']):
                df_target.at[index, 'wr_2'] = src_data['wr_2']
                
            # Update wr_4
            if pd.notna(src_data['wr_4']):
                df_target.at[index, 'wr_4'] = src_data['wr_4']
            
            updated_count += 1

    print(f"Updated {updated_count} rows.")

    # Save format
    # The original file likely uses specific quoting or encoding. 
    # We will stick to utf-8-sig for Excel compatibility if evident, or just utf-8.
    # Given the previous headers had BOM (﻿ID), we use utf-8-sig.
    df_target.to_csv(TARGET_FILE, index=False, encoding='utf-8-sig')
    print("Migration complete. Saved to caleb_categorized_data.csv")

if __name__ == "__main__":
    migrate_data()
