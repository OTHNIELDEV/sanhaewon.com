import os
import json
import argparse
import warnings

# Filter warnings from whisper
warnings.filterwarnings("ignore")

try:
    import whisper
except ImportError:
    print("Error: 'openai-whisper' is not installed. Please run: pip install openai-whisper ffmpeg-python")
    exit(1)

def generate_timestamps(video_path, model_size="base", output_path="transcript_data.json"):
    """
    Transcribes video audio and generates word-level timestamps.
    """
    print(f"Loading Whisper model ('{model_size}')...")
    model = whisper.load_model(model_size)

    print(f"Transcribing '{video_path}'... (This may take a while)")
    # word_timestamps=True is crucial for Karaoke UI
    result = model.transcribe(video_path, word_timestamps=True)

    print("Processing segments...")
    word_data = []
    
    # Flatten segments into a single list of words
    for segment in result["segments"]:
        for word in segment["words"]:
            word_data.append({
                "word": word["word"].strip(),
                "start": word["start"],
                "end": word["end"]
            })

    # Save to JSON
    print(f"Saving to '{output_path}'...")
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(word_data, f, ensure_ascii=False, indent=2)

    print("Done! Copy the content of the JSON file to your frontend.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate word-level timestamps from video.")
    parser.add_argument("video_file", help="Path to the video file (mp4, mp3, etc.)")
    parser.add_argument("--model", default="base", help="Whisper model size (tiny, base, small, medium, large)")
    parser.add_argument("--output", default="transcript_data.json", help="Output JSON filename")

    args = parser.parse_args()

    if not os.path.exists(args.video_file):
        print(f"Error: File '{args.video_file}' not found.")
        exit(1)

    generate_timestamps(args.video_file, args.model, args.output)
