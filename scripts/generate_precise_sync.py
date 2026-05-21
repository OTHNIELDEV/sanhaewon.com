import os
import json
import argparse
import warnings

# Filter warnings
warnings.filterwarnings("ignore")

try:
    import stable_whisper
except ImportError:
    print("Error: 'stable-ts' is not installed. Please run: pip install -U stable-ts ffmpeg-python")
    exit(1)

def generate_precise_timestamps(video_path, model_size="large-v3", output_path="transcript_sentences.json"):
    """
    Transcribes video audio and generates SENTENCE-level timestamps using Stable Whisper words.
    """
    print(f"Loading Stable Whisper model ('{model_size}')...")
    model = stable_whisper.load_model(model_size)

    print(f"Transcribing '{video_path}' with alignment refinement... (This may take a while)")
    
    # language='ko' is recommended
    result = model.transcribe(video_path, language='ko', word_timestamps=True)

    print("Processing words into sentences...")
    
    # Flatten all words from all segments
    all_words = []
    for segment in result.segments:
        all_words.extend(segment.words)

    sentences = []
    current_text_parts = []
    current_start = 0.0
    
    if all_words:
        current_start = all_words[0].start

    for i, word in enumerate(all_words):
        current_text_parts.append(word.word.strip())
        
        is_last_word = (i == len(all_words) - 1)
        has_punctuation = word.word.strip().endswith(('.', '?', '!'))
        
        has_long_pause = False
        if not is_last_word:
            next_word = all_words[i+1]
            if next_word.start - word.end > 1.0:
                has_long_pause = True
        
        # Split condition: Punctuation OR Long Pause OR End of Stream
        if has_punctuation or has_long_pause or is_last_word:
            full_text = " ".join(current_text_parts)
            sentences.append({
                "text": full_text,
                "start": current_start,
                "end": word.end
            })
            
            # Reset for next sentence
            current_text_parts = []
            if not is_last_word:
                current_start = all_words[i+1].start

    # Save to JSON
    print(f"Saving to '{output_path}'...")
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(sentences, f, ensure_ascii=False, indent=2)

    print(f"Done! Copy '{output_path}' to your frontend public folder.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate sentence-level timestamps using Stable Whisper.")
    parser.add_argument("video_file", help="Path to the video file (mp4, mp3, etc.)")
    parser.add_argument("--model", default="large-v3", help="Whisper model size (medium, large-v2, large-v3)")
    parser.add_argument("--output", default="transcript_sentences.json", help="Output JSON filename")

    args = parser.parse_args()

    if not os.path.exists(args.video_file):
        print(f"Error: File '{args.video_file}' not found.")
        exit(1)

    generate_precise_timestamps(args.video_file, args.model, args.output)
