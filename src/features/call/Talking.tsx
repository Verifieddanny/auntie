import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Auntie, type Mood } from '@/features/auntie/Auntie';
import { hear, match } from './hear';
import { LINES, type Line } from './lines';
import { GREETINGS, QUESTIONS, ROOM, type Reply } from './script';
import { useLater } from './useLater';
import { useListening } from './useListening';
import { useVoice } from './useVoice';
import { YourTurn } from './YourTurn';

// Small silences are what make it feel like a real call.
const PICK_UP_MS = 1400; // you say hello, she gets the phone to her ear
const BREATH_MS = 450; // before every line

const pickGreeting = () => GREETINGS[Math.floor(Math.random() * GREETINGS.length)];

// 'tapping' is the backup, for when the microphone or the server isn't working
type Turn = 'connecting' | 'hers' | 'yours' | 'thinking' | 'tapping';

export function Talking({ setRoom, onEnd }: { setRoom: (color: string) => void; onEnd: (said: Reply[]) => void }) {
    const { width } = useWindowDimensions();
    const { top } = useSafeAreaInsets();
    const { say, mouth } = useVoice();
    const { listen, level } = useListening();
    const later = useLater();
    const [line, setLine] = useState<Line | null>(null); // what's in the bubble
    const [mood, setMood] = useState<Mood>('listening');
    const [question, setQuestion] = useState(0);
    const [turn, setTurn] = useState<Turn>('connecting');
    const said = useRef<Reply[]>([]); // the replies she was happy to hear

    // Her face changes first. Then a breath. Then she speaks.
    const speak = (next: Line, face: Mood, then: () => void) => {
        setTurn('hers');
        setMood(face);
        setRoom(ROOM[face]);
        later(BREATH_MS, () => {
            setLine(next);
            say(next, then);
        });
    };

    const ask = (n: number) => speak(QUESTIONS[n].says, 'listening', () => void listenFor(n));

    // The microphone opens by itself. Whatever you say is matched to the replies she expects.
    const listenFor = async (n: number) => {
        setQuestion(n);
        setTurn('yours');
        try {
            const recording = await listen();
            setTurn('thinking');
            const reply = recording && match(await hear(recording), QUESTIONS[n].replies);
            if (reply) react(reply, n);
            else speak(LINES.sayAgain, 'sayAgain', () => ask(n));
        } catch (error) {
            console.warn(error);
            setTurn('tapping');
        }
    };

    const react = (reply: Reply, n: number) => {
        void Haptics.selectionAsync();
        if (!reply.again) said.current.push(reply);
        speak(reply.says, reply.mood, () => {
            if (reply.again) ask(n);
            else if (n + 1 < QUESTIONS.length) ask(n + 1);
            else speak(LINES.goodbye, 'proud', () => onEnd(said.current));
        });
    };

    useEffect(() => {
        later(PICK_UP_MS, () => speak(pickGreeting(), 'listening', () => ask(0)));
        // eslint-disable-next-line react-hooks/exhaustive-deps -- only once, when the call starts
    }, []);

    return (
        <View style={styles.screen}>
            {line && (
                <Animated.View key={line.igbo} entering={FadeInUp.duration(250)} style={[styles.bubble, { top: top + 16 }]}>
                    <Text style={styles.igbo}>{line.igbo}</Text>
                    <Text style={styles.english}>{line.english}</Text>
                </Animated.View>
            )}
            <Auntie mood={mood} width={width} mouth={mouth} nod={level} />
            <View style={styles.panel}>
                {turn === 'connecting' && <Text style={styles.wait}>Connecting…</Text>}
                {turn === 'hers' && <Text style={styles.wait}>Auntie is talking…</Text>}
                {(turn === 'yours' || turn === 'thinking') && (
                    <YourTurn replies={QUESTIONS[question].replies} level={level} thinking={turn === 'thinking'} />
                )}
                {turn === 'tapping' &&
                    QUESTIONS[question].replies.map((r, i) => (
                        <Animated.View key={r.text} entering={FadeInDown.delay(i * 70).duration(250)}>
                            <Pressable accessibilityRole="button" onPress={() => react(r, question)} style={styles.reply}>
                                <Text style={styles.replyText}>{r.text}</Text>
                                <Text style={styles.hint}>{r.hint}</Text>
                            </Pressable>
                        </Animated.View>
                    ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, justifyContent: 'flex-end' },
    bubble: {
        position: 'absolute', left: 24, right: 24, paddingVertical: 14, paddingHorizontal: 20,
        backgroundColor: '#FFFFFF', borderRadius: 26, alignItems: 'center',
    },
    igbo: { fontSize: 28, lineHeight: 34, fontWeight: '800', color: '#14163A', textAlign: 'center' },
    english: { fontSize: 16, fontWeight: '600', color: '#565874', textAlign: 'center' },
    panel: {
        marginTop: -40, height: 258, paddingTop: 20, paddingHorizontal: 20, gap: 10,
        backgroundColor: '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32,
    },
    reply: {
        height: 60, borderRadius: 20, borderWidth: 2, borderColor: '#C9CBDD', paddingHorizontal: 18,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    },
    replyText: { fontSize: 20, fontWeight: '700', color: '#14163A' },
    hint: { fontSize: 14, fontWeight: '600', color: '#565874' },
    wait: { marginTop: 70, fontSize: 18, fontWeight: '600', color: '#565874', textAlign: 'center' },
});