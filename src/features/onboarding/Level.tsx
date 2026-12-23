import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Auntie } from '@/features/auntie/Auntie';
import { Stage } from './Stage';

const LEVELS = [
    { text: 'I understand it, but I can’t reply', mood: 'listening' },
    { text: 'I know a few words', mood: 'happy' },
    { text: 'I’m starting from zero', mood: 'proud' },
] as const;

export function Level({ onNext }: { onNext: () => void }) {
    const { width } = useWindowDimensions();
    const [picked, setPicked] = useState(0);

    return (
        <Stage
            title="How much Igbo do you know?"
            art={<Auntie mood={LEVELS[picked].mood} width={width * 0.78} />}
            button="Continue"
            onNext={onNext}>
            <View style={styles.list}>
                {LEVELS.map((l, i) => (
                    <Pressable
                        key={l.text}
                        accessibilityRole="button"
                        accessibilityState={{ selected: i === picked }}
                        onPress={() => {
                            setPicked(i);
                            void Haptics.selectionAsync();
                        }}
                        style={[styles.level, i === picked && styles.levelOn]}>
                        <Text style={styles.levelText}>{l.text}</Text>
                    </Pressable>
                ))}
            </View>
        </Stage>
    );
}

const styles = StyleSheet.create({
    list: { gap: 10 },
    level: {
        minHeight: 56, borderRadius: 20, borderWidth: 3, borderColor: '#C9CBDD',
        justifyContent: 'center', paddingHorizontal: 18,
    },
    levelOn: { borderColor: '#14163A', backgroundColor: '#FFF1C9' },
    levelText: { fontSize: 18, fontWeight: '700', color: '#14163A' },
});