import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, withTiming, type SharedValue } from 'react-native-reanimated';

/** Shows the words to say, with a circle that grows as you get louder. */
export function SayIt({ text, level }: { text: string; level: SharedValue<number> }) {
    const glowStyle = useAnimatedStyle(() => ({
        transform: [{ scale: withTiming(1 + level.get() * 0.7, { duration: 90 }) }],
    }));

    return (
        <Animated.View entering={FadeIn} style={styles.box}>
            <Text style={styles.label}>Say it out loud</Text>
            <Text style={styles.text}>{text}</Text>
            <View style={styles.mic}>
                <Animated.View style={[styles.glow, glowStyle]} />
                <View style={styles.dot}>
                    <SymbolView name={{ ios: 'mic.fill', android: 'mic', web: 'mic' }} size={28} tintColor="#FFFFFF" />
                </View>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    box: { alignItems: 'center', gap: 2 },
    label: { fontSize: 16, fontWeight: '600', color: '#565874' },
    text: { fontSize: 32, lineHeight: 40, fontWeight: '800', color: '#14163A' },
    mic: { width: 110, height: 110, marginTop: 6, alignItems: 'center', justifyContent: 'center' },
    glow: { position: 'absolute', width: 64, height: 64, borderRadius: 32, backgroundColor: '#FFC531' },
    dot: {
        width: 60, height: 60, borderRadius: 30, backgroundColor: '#F0472A',
        alignItems: 'center', justifyContent: 'center',
    },
});