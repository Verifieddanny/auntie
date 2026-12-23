import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming,
    type SharedValue,
} from 'react-native-reanimated';

const FACES = {
    listening: { head: require('@/assets/auntie/head-listening.webp'), tilt: 0 },
    happy: { head: require('@/assets/auntie/head-happy.webp'), tilt: -4 },
    proud: { head: require('@/assets/auntie/head-proud.webp'), tilt: 7 },
    shocked: { head: require('@/assets/auntie/head-shocked.webp'), tilt: 0 },
    sideEye: { head: require('@/assets/auntie/head-side-eye.webp'), tilt: -6 },
    sayAgain: { head: require('@/assets/auntie/head-say-again.webp'), tilt: 7 },
};
export type Mood = keyof typeof FACES;
const MOODS = Object.keys(FACES) as Mood[];

type Props = {
    mood: Mood;
    width: number;
    mouth?: SharedValue<number>; // her voice: opens her mouth and nods her head
    nod?: SharedValue<number>; // your voice: only nods her head
};

export function Auntie({ mood, width, mouth, nod }: Props) {
    const calm = mood === 'listening';
    const tilt = useSharedValue(0);
    const blink = useSharedValue(0);

    useEffect(() => {
        tilt.set(withSpring(FACES[mood].tilt, { mass: 1, damping: 8, stiffness: 140 }));
    }, [mood, tilt]);

    useEffect(() => {
        blink.set(
            withRepeat(
                withSequence(
                    withDelay(3200, withTiming(1, { duration: 1 })), // shut
                    withDelay(130, withTiming(0, { duration: 1 })), // open again
                ),
                -1,
            ),
        );
    }, [blink]);

    // Smooth the mouth numbers, so her head nods instead of shaking.
    // Smooth the loudness, so her head nods instead of shaking.
    const energy = useDerivedValue(() =>
        withTiming(Math.max(mouth?.get() ?? 0, nod?.get() ?? 0), { duration: 140 }),
    );
    const headStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: energy.get() * width * 0.018 },
            { rotate: `${tilt.get() + energy.get() * 2}deg` },
        ],
    }));
    const talkStyle = useAnimatedStyle(() => ({ opacity: calm && (mouth?.get() ?? 0) > 0.55 ? 1 : 0 }));
    const blinkStyle = useAnimatedStyle(() => ({
        opacity: calm && (mouth?.get() ?? 0) === 0 ? blink.get() : 0,
    }));

    return (
        <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={`Auntie, ${mood}`}
            style={{ width, aspectRatio: 780 / 940 }}>
            <Image source={require('@/assets/auntie/body.webp')} style={styles.layer} />
            <Animated.View style={[styles.layer, styles.neck, headStyle]}>
                {MOODS.map((m) => (
                    <Image
                        key={m}
                        source={FACES[m].head}
                        style={[styles.layer, { opacity: m === mood ? 1 : 0 }]}
                    />
                ))}
                <Animated.View style={[styles.layer, blinkStyle]}>
                    <Image source={require('@/assets/auntie/head-blink.webp')} style={styles.layer} />
                </Animated.View>
                <Animated.View style={[styles.layer, talkStyle]}>
                    <Image source={require('@/assets/auntie/head-talking.webp')} style={styles.layer} />
                </Animated.View>
            </Animated.View>
            {mood === 'sayAgain' && (
                <Image source={require('@/assets/auntie/arm.webp')} style={[styles.layer, styles.handToEar]} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    layer: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
    neck: { transformOrigin: ['50%', '75.4%', 0] },
    handToEar: { transformOrigin: ['86.5%', '98%', 0], transform: [{ rotate: '-8deg' }] },
});