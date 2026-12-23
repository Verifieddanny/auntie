import io
import re
import unicodedata

import av
import numpy as np
import torch
# ❌ from fastapi import FastAPI, File, UploadFile
from fastapi import FastAPI, Request
from transformers import WhisperForConditionalGeneration, WhisperProcessor

MODEL = "BuzzASR/igbo"
REPLIES = ["Adị m mma", "Ka ọ dị", "Naanị achịcha", "Osikapa na anụ"]
RUBBISH = "rubbish"
PASS = 0.7
RATE = 16000

app = FastAPI()


def plain(text):
    text = unicodedata.normalize("NFD", text.lower())
    text = "".join(c for c in text if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9 ]", "", text)


def closeness(a, b):
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        before, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            before, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, before + (x != y))
    return 1 - row[-1] / max(len(a), len(b), 1)


def pick(heard):
    words = plain(heard).split()
    parts = ["".join(words[i:j]) for i in range(len(words)) for j in range(i + 1, len(words) + 1)]
    score, reply = max(
        (max((closeness(p, plain(r).replace(" ", "")) for p in parts), default=0), r)
        for r in REPLIES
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
                sound.to(device, dtype),
                num_beams=1,
                no_repeat_ngram_size=3,
                repetition_penalty=1.2,
            )
        return processor.batch_decode(ids, skip_special_tokens=True)[0].strip()

    return transcribe


def decode_audio(data: bytes) -> np.ndarray:
    resampler = av.AudioResampler(format="flt", layout="mono", rate=RATE)
    chunks = []
    with av.open(io.BytesIO(data)) as container:
        for frame in container.decode(audio=0):
            for resampled in resampler.resample(frame):
                chunks.append(resampled.to_ndarray())
    if not chunks:
        return np.array([], dtype=np.float32)
    return np.concatenate(chunks, axis=1)[0].astype(np.float32)


transcribe = load()


@app.post("/hear")
async def hear(request: Request):
    audio = decode_audio(await request.body())
    if audio.size == 0 or np.abs(audio).max() < 0.01:
        return {"text": ""}

    text = transcribe(audio)
    print("Heard:", text)
    return {"text": text}
