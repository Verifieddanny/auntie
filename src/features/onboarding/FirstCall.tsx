
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
    interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';

import { Stage } from './Stage';
import { formatTime } from './time';

const LOOP_MS = 1800;

export function FirstCall({ minutes, onNext }: { minutes: number; onNext: () => void }) {
    const { width } = useWindowDimensions();
    const shake = useSharedValue(0);
    const ripple = useSharedValue(0);

    useEffect(() => {
        const ring = [-9, 9, -9, 9, -9, 9, -5, 0].map((deg) => withTiming(deg, { duration: 80 }));
        shake.set(withRepeat(withSequence(...ring, withDelay(LOOP_MS - 640, withTiming(0, { duration: 0 }))), -1));
        ripple.set(withRepeat(withTiming(1, { duration: LOOP_MS }), -1));

        const buzz = () => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        const timer = setInterval(buzz, LOOP_MS);
        return () => clearInterval(timer);
    }, [ripple, shake]);

    const phoneStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${shake.get()}deg` }] }));
    const rippleStyle = useAnimatedStyle(() => ({
        opacity: interpolate(ripple.get(), [0, 0.02, 1], [0, 0.9, 0]),
        transform: [{ scale: interpolate(ripple.get(), [0, 1], [0.6, 1.5]) }],
    }));

    return (
        <Stage
            title="She’s calling you already"
            art={
                <View style={styles.art}>
                    <Animated.View style={[styles.ripple, rippleStyle]} />
                    <Animated.View style={phoneStyle}>
                        <Image
                            source={require('@/assets/auntie/phone.webp')}
                            style={{ width: width * 0.92, aspectRatio: 760 / 560 }}
                        />
                    </Animated.View>
                </View>
            }
            button="Pick up your first call"
            onNext={onNext}>
            <Text style={styles.body}>
                After this one, she’ll ring every day at {formatTime(minutes)}. You can change that any time.
            </Text>
        </Stage>
    );
}

const styles = StyleSheet.create({
    art: { height: 460, alignItems: 'center', justifyContent: 'center' },
    ripple: {
        position: 'absolute', width: 300, height: 300, borderRadius: 150,
        borderWidth: 16, borderColor: '#FFFFFF',
    },
    body: { fontSize: 19, lineHeight: 26, color: '#14163A' },
});