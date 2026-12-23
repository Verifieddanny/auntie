import { File } from 'expo-file-system';

import type { Reply } from './script';

const EAR = process.env.EXPO_PUBLIC_EAR_URL ?? 'http://localhost:8000';
const CLOSE_ENOUGH = 0.7; // 1 is perfect, 0 is nothing alike
const TOO_LONG = 40; // letters. The model invents long sentences when it hears noise

/** Sends a recording to the server and gets back the words it heard. */
export async function hear(uri: string) {
    const res = await fetch(`${EAR}/hear`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: await new File(uri).bytes(),
    });
    if (!res.ok) throw new Error(`The ear answered ${res.status}`);
    const { text } = (await res.json()) as { text: string };
    return text;
}

/** The reply you most likely said, or null if it was nothing like any of them. */
export function match(heard: string, replies: Reply[]) {
    const words = plain(heard).split(' ').filter(Boolean);
    if (words.join('').length > TOO_LONG) return null;

    let best: Reply | null = null;
    let bestScore = CLOSE_ENOUGH;
    for (const reply of replies) {
        for (const phrase of [reply.text, ...(reply.sounds ?? [])]) {
            const target = plain(phrase).replaceAll(' ', '');
            // Try every run of words, so "Adị m mma, Auntie" still counts.
            for (let from = 0; from < words.length; from++) {
                for (let to = from + 1; to <= words.length; to++) {
                    const score = closeness(words.slice(from, to).join(''), target);
                    if (score > bestScore) [best, bestScore] = [reply, score];
                }
            }
        }
    }
    return best;
}

/** Lowercase, with no dots or punctuation: "Adị m mma!" becomes "adi m mma". */
function plain(text: string) {
    return text.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '');
}

/** 1 if the letters are the same, lower for every letter that has to change. */
function closeness(a: string, b: string) {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        const next = [i];
        for (let j = 1; j <= b.length; j++) {
            const swap = row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
            next[j] = Math.min(row[j] + 1, next[j - 1] + 1, swap);
        }
        row = next;
    }
    return 1 - row[b.length] / Math.max(a.length, b.length, 1);
}