import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming,
} from 'react-native-reanimated';

export function WavingAuntie({ width }: { width: number }) {
    const wave = useSharedValue(-13);

    useEffect(() => {
        wave.set(
            withRepeat(
                withTiming(1, { duration: 450, easing: Easing.inOut(Easing.quad) }),
                -1, // forever
                true, // back and forth
            ),
        );
    }, [wave]);

    const armStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${wave.get()}deg` }],
    }));

    return (
        <View style={{ width, aspectRatio: 780 / 940 }}>
            <Image source={require('@/assets/auntie/body.webp')} style={styles.layer} />
            <Image source={require('@/assets/auntie/head-happy.webp')} style={styles.layer} />
            <Animated.View style={[styles.layer, styles.arm, armStyle]}>
                <Image source={require('@/assets/auntie/arm.webp')} style={styles.layer} />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    layer: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
    arm: { transformOrigin: ['86.5%', '98%', 0] }, // her elbow
});