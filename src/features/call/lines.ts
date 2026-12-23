import mouth from '@/assets/audio/mouth.json';

export type Line = {
    audio: number;
    mouth: string; // how open her mouth is, 20 numbers a second, 0 to 9
    igbo: string; // TODO: change these to exactly what Mum says
    english: string;
};

export const LINES = {
    greetingOne: { audio: require('@/assets/audio/01-greeting-one.mp3'), mouth: mouth.greetingOne, igbo: 'Nwa m, mgbede ọma!', english: 'My child, good evening!' },
    greetingTwo: { audio: require('@/assets/audio/02-greeting-two.mp3'), mouth: mouth.greetingTwo, igbo: 'Ị zara oku m!', english: 'You picked up! It’s your auntie.' },
    greetingThree: { audio: require('@/assets/audio/03-greeting-three.mp3'), mouth: mouth.greetingThree, igbo: 'O teela anya!', english: 'It’s been a long time!' },
    howAreYou: { audio: require('@/assets/audio/04-how-are-you.mp3'), mouth: mouth.howAreYou, igbo: 'Kedu ka i mere?', english: 'How are you?' },
    whatDidYouEat: { audio: require('@/assets/audio/06-what-did-you-eat.mp3'), mouth: mouth.whatDidYouEat, igbo: 'Gịnị ka i riri taa?', english: 'What did you eat today?' },
    onlyBread: { audio: require('@/assets/audio/07-only-bread.mp3'), mouth: mouth.onlyBread, igbo: 'Naanị achịcha?!', english: 'Only bread?!' },
    ateWell: { audio: require('@/assets/audio/08-ate-well.mp3'), mouth: mouth.ateWell, igbo: 'Ọ dị mma!', english: 'Very good! That’s how to eat.' },
    wellDone: { audio: require('@/assets/audio/09-well-done.mp3'), mouth: mouth.wellDone, igbo: 'I mere nke ọma!', english: 'You did well!' },
    speakIgbo: { audio: require('@/assets/audio/10-speak-igbo.mp3'), mouth: mouth.speakIgbo, igbo: 'Ah ah! Sụọ Igbo!', english: 'Speak Igbo!' },
    sayAgain: { audio: require('@/assets/audio/11-say-again.mp3'), mouth: mouth.sayAgain, igbo: 'Kwuo ya ọzọ', english: 'Say it again' },
    goodbye: { audio: require('@/assets/audio/12-goodbye.mp3'), mouth: mouth.goodbye, igbo: 'Ka ọ dị!', english: 'Bye bye!' },
} satisfies Record<string, Line>;