import { useAudioPlayer } from 'expo-audio';
import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
    FadeIn, interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Auntie } from '@/features/auntie/Auntie';

const PHONE = { ios: 'phone.fill', android: 'call', web: 'call' } as const;

const LOOP_MS = 1600;

type Props = { onPickUp: () => void; onDecline: () => void };

export function Ringing({ onPickUp, onDecline }: Props) {
    const { width } = useWindowDimensions();
    const { top } = useSafeAreaInsets();
    const ringtone = useAudioPlayer(require('@/assets/audio/call-ringtone.mp3'));

    const shake = useSharedValue(0);
    const ripple = useSharedValue(0);

    useEffect(() => {
        const ring = [-14, 14, -14, 14, -14, 14, -8, 0].map((deg) => withTiming(deg, { duration: 80 }));
        shake.set(withRepeat(withSequence(...ring, withDelay(LOOP_MS - 640, withTiming(0, { duration: 0 }))), -1));
        ripple.set(withRepeat(withTiming(1, { duration: LOOP_MS }), -1));
    }, [ripple, shake]);

    const pickUpStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${shake.get()}deg` }] }));
    // The same phone, turned face down, with a gentler shake.
    const hangUpStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${135 + shake.get() * 0.4}deg` }] }));
    const rippleStyle = useAnimatedStyle(() => ({
        opacity: interpolate(ripple.get(), [0, 0.02, 1], [0, 0.6, 0]),
        transform: [{ scale: interpolate(ripple.get(), [0, 1], [0.6, 1.3]) }],
    }));

    useEffect(() => {
        ringtone.play(); // it stops by itself when this screen goes away
        const sub = ringtone.addListener('playbackStatusUpdate', (status) => {
            if (!status.didJustFinish) return;
            void ringtone.seekTo(0);
            ringtone.play(); // ring again until you answer
        });
        return () => sub.remove();
    }, [ringtone]);

    return (
        <View style={styles.screen}>
            <Animated.View entering={FadeIn} style={[styles.who, { top: top + 24 }]}>
                <Text style={styles.name}>Auntie</Text>
                <Text style={styles.sub}>is calling you</Text>
            </Animated.View>
            <View>
                <Animated.View style={[styles.ripple, rippleStyle]} />
                <Auntie mood="listening" width={width} />
            </View>
            <View style={styles.panel}>
                <View style={styles.choice}>
                    <Pressable accessibilityRole="button" accessibilityLabel="Not now" onPress={onDecline} style={[styles.round, styles.no]}>
                        <Animated.View style={hangUpStyle}>
                            <SymbolView name={PHONE} size={36} tintColor="#FFFFFF" />
                        </Animated.View>
                    </Pressable>
                    <Text style={styles.label}>Not now</Text>
                </View>
                <View style={styles.choice}>
                    <Pressable accessibilityRole="button" accessibilityLabel="Pick up" onPress={onPickUp} style={[styles.round, styles.yes]}>
                        <Animated.View style={pickUpStyle}>
                            <SymbolView name={PHONE} size={36} tintColor="#14163A" />
                        </Animated.View>
                    </Pressable>
                    <Text style={styles.label}>Pick up</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, justifyContent: 'flex-end' },
    who: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
    name: { fontSize: 56, lineHeight: 60, fontWeight: '800', color: '#14163A' },
    sub: { fontSize: 19, fontWeight: '600', color: '#14163A' },
    ripple: {
        position: 'absolute', alignSelf: 'center', top: 20, width: 420, height: 420, borderRadius: 210,
        borderWidth: 18, borderColor: '#FFFFFF',
    },
    panel: {
        marginTop: -40, paddingTop: 28, paddingBottom: 44, paddingHorizontal: 52,
        flexDirection: 'row', justifyContent: 'space-between',
        backgroundColor: '#14163A', borderTopLeftRadius: 32, borderTopRightRadius: 32,
    },
    choice: { alignItems: 'center', gap: 10 },
    round: { width: 78, height: 78, borderRadius: 39, alignItems: 'center', justifyContent: 'center' },
    no: { backgroundColor: '#E23F1C' },
    yes: { backgroundColor: '#FFC531' },
    label: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});