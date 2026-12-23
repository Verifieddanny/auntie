import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming,
} from 'react-native-reanimated';

export function Clock({ minutes, width }: { minutes: number; width: number }) {
    const time = useSharedValue(minutes - 180); // start 3 hours early, so the hands spin in
    const rock = useSharedValue(-3);

    useEffect(() => {
        time.set(withTiming(minutes, { duration: 1100, easing: Easing.out(Easing.cubic) }));
    }, [minutes, time]);

    // Tick, tock: lean one way, then the other, forever.
    useEffect(() => {
        rock.set(
            withRepeat(withTiming(3, { duration: 500, easing: Easing.inOut(Easing.quad) }), -1, true),
        );
    }, [rock]);

    const rockStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rock.get()}deg` }] }));
    // The hour hand turns 360° in 720 minutes, the minute hand in 60.
    const hourStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${time.get() / 2}deg` }] }));
    const minuteStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${time.get() * 6}deg` }] }));

    return (
        <Animated.View style={[{ width, aspectRatio: 680 / 760 }, styles.clock, rockStyle]}>
            <Image source={require('@/assets/auntie/clock.webp')} style={StyleSheet.absoluteFill} />
            <Animated.View style={[styles.hand, styles.hour, hourStyle]} />
            <Animated.View style={[styles.hand, styles.minute, minuteStyle]} />
            <View style={styles.pin} />
        </Animated.View>
    );
}

// 55.5% down is the middle of the clock face, measured from the picture.
const styles = StyleSheet.create({
    clock: { transformOrigin: ['50%', '100%', 0] }, // rock on its feet
    hand: {
        position: 'absolute', left: '50%', bottom: '44.5%',
        borderRadius: 6,
        transformOrigin: ['50%', '100%', 0], // turn around the bottom end
    },
    hour: { width: 10, marginLeft: -5, height: '13%', backgroundColor: '#14163A' },
    minute: { width: 7, marginLeft: -3.5, height: '19%', backgroundColor: '#F0472A' },
    pin: {
        position: 'absolute', left: '50%', top: '55.5%',
        width: 16, height: 16, marginLeft: -8, marginTop: -8,
        borderRadius: 8, backgroundColor: '#14163A',
    },
});