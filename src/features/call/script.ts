import type { Mood } from '@/features/auntie/Auntie';
import { LINES, type Line } from './lines';

export type Reply = {
    text: string;
    hint: string;
    mood: Mood;
    says: Line;
    again?: boolean;
    sounds?: string[]; // English words, spelled the way an Igbo ear writes them
};
export type Question = { says: Line; replies: Reply[] };

export const GREETINGS: Line[] = [LINES.greetingOne, LINES.greetingTwo, LINES.greetingThree];

export const QUESTIONS: Question[] = [
    {
        says: LINES.howAreYou,
        replies: [
            { text: 'Adị m mma', hint: 'I am fine', mood: 'happy', says: LINES.wellDone },
            { text: 'I’m fine, thanks', hint: 'in English', mood: 'sideEye', says: LINES.speakIgbo, again: true, sounds: ['fine', 'fain'] },
            { text: 'Ka ọ dị', hint: 'Goodbye', mood: 'sayAgain', says: LINES.sayAgain, again: true },
        ],
    },
    {
        says: LINES.whatDidYouEat,
        replies: [
            { text: 'Naanị achịcha', hint: 'Only bread', mood: 'shocked', says: LINES.onlyBread },
            { text: 'Osikapa na anụ', hint: 'Rice and meat', mood: 'happy', says: LINES.ateWell },
            { text: 'Just bread o', hint: 'in English', mood: 'sideEye', says: LINES.speakIgbo, again: true, sounds: ['bread', 'bred', 'rice', 'rais'] },
        ],
    },
];

export const ROOM: Record<Mood, string> = {
    listening: '#FFC531',
    happy: '#FF9DBF',
    proud: '#FF9DBF',
    shocked: '#8FD3FF',
    sideEye: '#FF6A45',
    sayAgain: '#BFE6D2',
};