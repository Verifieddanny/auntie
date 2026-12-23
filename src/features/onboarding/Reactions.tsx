import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Auntie, type Mood } from '@/features/auntie/Auntie';
import { Stage } from './Stage';

const REPLIES = [
    { text: 'Adị m mma', mood: 'happy', room: '#FF9DBF', line: 'Igbo makes her smile.' },
    { text: 'I’m fine', mood: 'sideEye', room: '#FF6A45', line: 'English gets you the side-eye.' },
] as const;

type Props = { onNext: () => void; setRoom: (color: string) => void };

export function Reactions({ onNext, setRoom }: Props) {
    const { width } = useWindowDimensions();
    const [picked, setPicked] = useState<number | null>(null);
    const reply = picked === null ? null : REPLIES[picked];
    const mood: Mood = reply?.mood ?? 'listening';

    const pick = (i: number) => {
        setPicked(i);
        setRoom(REPLIES[i].room);
        void Haptics.impactAsync();
    };

    return (
        <Stage
            title="Her face tells you how you did"
            art={<Auntie mood={mood} width={width} />}
            button="Got it"
            onNext={onNext}>
            <Text style={styles.line}>{reply?.line ?? 'She asks how you are. Tap a reply.'}</Text>
            <View style={styles.row}>
                {REPLIES.map((r, i) => (
                    <Pressable
                        key={r.text}
                        accessibilityRole="button"
                        accessibilityState={{ selected: i === picked }}
                        onPress={() => pick(i)}
                        style={[styles.reply, i === picked && styles.replyOn]}>
                        <Text style={styles.replyText}>{r.text}</Text>
                    </Pressable>
                ))}
            </View>
        </Stage>
    );
}

const styles = StyleSheet.create({
    line: { fontSize: 18, fontWeight: '600', color: '#14163A' },
    row: { flexDirection: 'row', gap: 10 },
    reply: {
        flex: 1, height: 62, borderRadius: 20, borderWidth: 3, borderColor: '#C9CBDD',
        alignItems: 'center', justifyContent: 'center',
    },
    replyOn: { borderColor: '#14163A' },
    replyText: { fontSize: 20, fontWeight: '700', color: '#14163A' },
});