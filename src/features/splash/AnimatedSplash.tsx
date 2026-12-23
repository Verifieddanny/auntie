import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
    Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

export function AnimatedSplash({ onDone }: { onDone: () => void }) {
    const { height } = useWindowDimensions();

    const shake = useSharedValue(0);
    const drop = useSharedValue(0);
    const ripple = useSharedValue(0);

    const play = () => {
        SplashScreen.hide();
        const ring = [-11, 11, -9, 9, -5, 0].map((deg) => withTiming(deg, { duration: 75 }));
        shake.set(withSequence(...ring, withDelay(180, withSequence(...ring))));

        ripple.set(
            withSequence(
                withTiming(1, { duration: 600 }), 
                withTiming(0, { duration: 0 }), 
                withDelay(30, withTiming(1, { duration: 600 })), 
            ),
        );

        drop.set(withDelay(1160, withSequence(
            withTiming(-0.06, { duration: 130 }),
            withTiming(1, {
                duration: 290,
                easing: Easing.in(Easing.quad)
            }, (finished: any) => {
                if (finished) scheduleOnRN(onDone);
            }
            )
        )));
    };

    const phoneStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: drop.get() * height * 0.75 },
            { rotate: `${shake.get()}deg` },
        ],
    }));

    const rippleStyle = useAnimatedStyle(() => ({
        opacity: interpolate(ripple.get(), [0, 0.01, 1], [0, 0.9, 0]),
        transform: [{ scale: interpolate(ripple.get(), [0, 1], [0.6, 1.7]) }],
    }));

    return (
        <View style={styles.cover}>
            <Animated.View style={[styles.ripple, rippleStyle]} />
            <Animated.View style={phoneStyle}>
                <Image
                    source={require('@/assets/auntie/splash-phone.png')}
                    style={styles.phone}
                    onDisplay={play}
                />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    cover: {
        ...StyleSheet.absoluteFill,
        backgroundColor: '#FFC531',
        alignItems: 'center',
        justifyContent: 'center',
    },
    phone: { width: 288, height: 288 },
    ripple: {
        position: 'absolute',
        width: 260,
        height: 260,
        borderRadius: 130,
        borderWidth: 14,
        borderColor: '#FFFFFF',
    },
});