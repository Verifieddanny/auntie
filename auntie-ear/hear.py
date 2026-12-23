"""Can the model tell which reply you said? Run it, press Enter, and talk."""
import re
import unicodedata

import sounddevice as sd
import torch
from transformers import WhisperForConditionalGeneration, WhisperProcessor

MODEL = "BuzzASR/igbo"
REPLIES = ["Adị m mma", "Ka ọ dị", "Naanị achịcha", "Osikapa na anụ"]
RUBBISH = "rubbish"
PASS = 0.7  # how close is close enough: 1 is perfect, 0 is nothing alike
RATE = 16000
SECONDS = 4

# What to say, and what the script should answer
TESTS = [(f'Say "{r}"', r) for r in REPLIES] * 3 + [
    ("Say any nonsense you like", RUBBISH),
    ("Say something in English", RUBBISH),
    ('Say "Kedu ka i mere?" (real Igbo, but not one of the replies)', RUBBISH),
    ("Stay quiet", RUBBISH),
]


def plain(text):
    """Lowercase, with no dots, accents or punctuation: "Adị m mma!" becomes "adi m mma"."""
    text = unicodedata.normalize("NFD", text.lower())
    text = "".join(c for c in text if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9 ]", "", text)


def closeness(a, b):
    """1 if the letters are the same, lower for every letter that has to change."""
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        before, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            before, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, before + (x != y))
    return 1 - row[-1] / max(len(a), len(b), 1)


def pick(heard):
    """The reply it sounds most like, and how close. Extra words around it are allowed."""
    words = plain(heard).split()
    parts = ["".join(words[i:j]) for i in range(len(words)) for j in range(i + 1, len(words) + 1)]
    score, reply = max(
        (max((closeness(p, plain(r).replace(" ", "")) for p in parts), default=0), r) for r in REPLIES
    )
    return (reply if score >= PASS else RUBBISH), score


def load():
    device = "mps" if torch.backends.mps.is_available() else "cpu"
    dtype = torch.float16 if device == "mps" else torch.float32
    processor = WhisperProcessor.from_pretrained(MODEL)
    model = WhisperForConditionalGeneration.from_pretrained(MODEL, dtype=dtype).to(device).eval()

    def transcribe(audio):
        sound = processor(audio, sampling_rate=RATE, return_tensors="pt").input_features
        with torch.no_grad():
            ids = model.generate(
                sound.to(device, dtype), num_beams=1, no_repeat_ngram_size=3, repetition_penalty=1.2
            )
        return processor.batch_decode(ids, skip_special_tokens=True)[0].strip()

    return transcribe


def record():
    audio = sd.rec(SECONDS * RATE, samplerate=RATE, channels=1, dtype="float32")
    sd.wait()
    return audio[:, 0]


def main():
    print("Loading the model. The first time, it downloads a few GB...")
    transcribe = load()
    right = 0

    for n, (ask, want) in enumerate(TESTS, 1):
        input(f"\n{n}/{len(TESTS)}  {ask}\n      Press Enter, then talk. ")
        print(f"      Listening for {SECONDS} seconds...")
        audio = record()
        if abs(audio).max() < 0.01:
            heard, got, score = "(silence)", RUBBISH, 0
        else:
            heard = transcribe(audio)
            got, score = pick(heard)
        right += got == want
        print(f"      It heard: {heard}")
        print(f"      {'✅' if got == want else '❌'} {got}  (closeness {score:.2f})")

    print(f"\nIt got {right} out of {len(TESTS)} right.")


if __name__ == "__main__":
    main()
