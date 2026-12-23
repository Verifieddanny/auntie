import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, withTiming, type SharedValue } from 'react-native-reanimated';

import { useSettings } from '@/features/settings/useSettings';
import type { Reply } from './script';

type Props = { replies: Reply[]; level: SharedValue<number>; thinking: boolean };

/** The open microphone, with ideas for what to say if you want them. */
export function YourTurn({ replies, level, thinking }: Props) {
    const { hints, toggleHints } = useSettings();
    const glowStyle = useAnimatedStyle(() => ({
        transform: [{ scale: withTiming(1 + level.get() * 0.7, { duration: 90 }) }],
    }));

    return (
        <Animated.View entering={FadeIn} style={styles.box}>
            <View style={styles.ideas}>
                {hints ? (
                    replies.map((r) => (
                        <View key={r.text} style={styles.idea}>
                            <Text style={styles.igbo}>{r.text}</Text>
                            <Text style={styles.english}>{r.hint}</Text>
                        </View>
                    ))
                ) : (
                    <Text style={styles.alone}>Answer her in Igbo</Text>
                )}
            </View>
            <View style={[styles.mic, thinking && styles.faded]}>
                <Animated.View style={[styles.glow, glowStyle]} />
                <View style={styles.dot}>
                    <SymbolView name={{ ios: 'mic.fill', android: 'mic', web: 'mic' }} size={28} tintColor="#FFFFFF" />
                </View>
            </View>
            <Text style={styles.status}>{thinking ? 'Hmm…' : 'Listening'}</Text>
            <Pressable accessibilityRole="button" onPress={toggleHints} hitSlop={14} style={styles.toggle}>
                <Text style={styles.toggleText}>{hints ? 'Hide hints' : 'Show hints'}</Text>
            </Pressable>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    box: { flex: 1, alignItems: 'center' },
    ideas: { alignSelf: 'stretch', height: 102, justifyContent: 'center' },
    idea: { height: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    igbo: { fontSize: 20, fontWeight: '700', color: '#14163A' },
    english: { fontSize: 15, fontWeight: '600', color: '#565874' },
    alone: { fontSize: 24, fontWeight: '800', textAlign: 'center', color: '#14163A' },
    mic: { width: 100, height: 100, alignItems: 'center', justifyContent: 'center' },
    faded: { opacity: 0.4 },
    glow: { position: 'absolute', width: 60, height: 60, borderRadius: 30, backgroundColor: '#FFC531' },
    dot: {
        width: 56, height: 56, borderRadius: 28, backgroundColor: '#F0472A',
        alignItems: 'center', justifyContent: 'center',
    },
    status: { position: 'absolute', left: 4, bottom: 48, fontSize: 16, fontWeight: '600', color: '#565874' },
    toggle: { position: 'absolute', right: 4, bottom: 48 },
    toggleText: { fontSize: 16, fontWeight: '700', color: '#14163A' },
});