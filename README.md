# Auntie

**An Igbo auntie who rings your phone and won't let you answer in English.**

You pick up, she asks you something in Igbo, and you answer out loud. Get it right and she beams. Answer in English and you get the side-eye. Mumble and she asks you to say it again.

Her voice is a real person's, not a robot's.

![A call: she rings, asks a question, listens, then reacts](docs/call.webp)

## Where it is now

It works end to end on an iOS simulator, with the speech server running on the same Mac.

| Works | Not built yet |
|---|---|
| Animated splash and five-step onboarding | The daily call: she can't ring you by herself yet |
| A full call: greeting, two questions, goodbye | More than two questions, so calls don't repeat |
| Hands-free answers, with hints you can hide | Conversations that go off the script |
| Six moods, and a head that moves with the voices | Grandpa, Market and In-laws, who are only placeholders |
| "What you can say now" after each call | A hang-up button during a call |
| Remembers your call time, hints and number of calls | The speech server running online |

The Igbo captions are still being checked against the recordings.

## Screens

**First time you open it**

![Onboarding: meet her, see her reactions, choose your level, choose a time, first call](docs/onboarding.webp)

**The end of a call, and home**

![Shocked at your dinner, the words you can now say, and the home screen](docs/after.webp)

## How it works

```mermaid
flowchart LR
    subgraph phone["Phone (Expo app)"]
        voice["useVoice<br/>plays her line, moves her mouth"]
        mic["useListening<br/>records until you pause"]
        match["hear.ts<br/>picks the closest reply"]
        script["script.ts<br/>questions and replies"]
        face["Auntie<br/>face, head and room colour"]
    end
    subgraph server["Speech server (Python)"]
        api["POST /hear"]
        model["BuzzASR Igbo<br/>speech to text"]
    end

    script --> voice --> mic
    mic -- "recording" --> api --> model
    model -- "Igbo text" --> match
    script -- "expected replies" --> match
    match --> face --> voice
```

One turn of a call:

1. **She speaks.** Her lines are recordings. `mouth.json` holds how loud each one is, 20 times a second, and that opens her mouth.
2. **You speak.** The microphone opens by itself and stops after 1.2 seconds of quiet.
3. **The server writes down what it heard.** It returns text and keeps nothing.
4. **The app decides which reply you meant.** It ignores accents, dots and spaces, then counts how many letters differ. Below 70% alike, she says "Kwuo ya ọzọ".
5. **She reacts.** Her face changes first, then the room, then she talks.

**Why match against a few replies?** Igbo speech recognition still makes a lot of mistakes. In testing it wrote "Osikapa na anụ" as "o si kpa na anọ". That's wrong as a sentence, but clearly the closest of three answers.

If the microphone or server isn't available, the replies turn into buttons, so a call never gets stuck.

## Run it

You need a Mac with Xcode, Node and Python 3.

**1. The speech server**

```bash
cd auntie-ear
python3 -m venv .venv
source .venv/bin/activate
pip install torch transformers fastapi uvicorn av sounddevice
python -m uvicorn server:app --port 8000
```

The first run downloads the model, which is a few GB. Leave it running.

**2. The app**, in a second terminal

```bash
npm install
npx expo run:ios
```

The app looks for the server at `http://localhost:8000`. To use another address, set `EXPO_PUBLIC_EAR_URL`. Anything starting with `EXPO_PUBLIC_` ends up inside the app, so never put a key there.

**To test the model without the app**, run `python hear.py` in `auntie-ear`. It asks you to say 16 things and scores itself.

## Where things are

```
src/
  app/                 screens: onboarding, home, call
  features/
    auntie/            Auntie herself: layers, moods, blinking, nodding
    call/              ringing, talking, listening, matching, the script
    home/              who can call you
    onboarding/        the five steps, plus the shared Stage and TimePicker
    settings/          what the app remembers
    splash/            opening animation
assets/
  audio/               her recordings, the ringtone and mouth.json
  auntie/              Auntie in layers: body, heads, arm
auntie-ear/            the speech server and its test script
```

**To add a question:** put the recording in `assets/audio`, add it to `lines.ts`, then add the question and its replies to `script.ts`. Each line also needs its loudness numbers in `mouth.json`.

## Built with

Expo SDK 58, React Native, Reanimated 4, Zustand and SQLite for the app. FastAPI and [BuzzASR Igbo](https://huggingface.co/BuzzASR/igbo) for the ears. Auntie was modelled in Blender.

## Next

1. The daily call
2. More recorded lines, so every call is different
3. AI that chooses which recorded line she says next
4. More callers, then more languages

## Please don't reuse

The voice recordings belong to the person who made them, and the ringtone song belongs to its owner.
