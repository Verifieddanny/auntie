import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    Easing, FadeInDown, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
    title: string;
    art: ReactNode; // Auntie, or the clock and phone later
    children: ReactNode; // what goes in the white panel
    button: string;
    side?: { text: string; onPress: () => void }; // a second, quieter button
    onNext: () => void;
};

export function Stage({ title, art, children, button, onNext, side }: Props) {
    const { top } = useSafeAreaInsets();
    const artY = useSharedValue(660);
    const panelY = useSharedValue(300);

    useEffect(() => {
        artY.set(withSpring(0, { mass: 1, damping: 15, stiffness: 100 }));
        panelY.set(withDelay(60, withTiming(0, { duration: 320, easing: Easing.out(Easing.cubic) })));
    }, [artY, panelY]);

    const artStyle = useAnimatedStyle(() => ({ transform: [{ translateY: artY.get() }] }));
    const panelStyle = useAnimatedStyle(() => ({ transform: [{ translateY: panelY.get() }] }));

    return (
        <View style={styles.stage}>
            <Animated.Text
                entering={FadeInDown.delay(300).duration(300)}
                style={[styles.title, { top: top + 56 }]}>
                {title}
            </Animated.Text>
            <Animated.View style={[styles.art, artStyle]}>{art}</Animated.View>
            <Animated.View style={[styles.panel, panelStyle]}>
                {children}
                <View style={styles.buttons}>
                    <Pressable accessibilityRole="button" onPress={onNext} style={[styles.button, styles.main]}>
                        <Text style={styles.buttonText}>{button}</Text>
                    </Pressable>
                    {side && (
                        <Pressable accessibilityRole="button" onPress={side.onPress} style={[styles.button, styles.side]}>
                            <Text style={styles.sideText}>{side.text}</Text>
                        </Pressable>
                    )}
                </View>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    stage: { flex: 1, justifyContent: 'flex-end' },
    title: {
        position: 'absolute', left: 24, right: 24,
        fontSize: 42, lineHeight: 44, fontWeight: '800', color: '#14163A',
    },
    panel: {
        marginTop: -40,
        paddingTop: 22, paddingHorizontal: 24, paddingBottom: 34,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 32, borderTopRightRadius: 32,
        gap: 16,
    },
    art: { alignItems: 'center' },
    buttonText: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
    buttons: { flexDirection: 'row', gap: 10 },
    button: { height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
    main: { flex: 1, backgroundColor: '#14163A' },
    side: { paddingHorizontal: 20, backgroundColor: '#E6E7F0' },
    sideText: { color: '#14163A', fontSize: 18, fontWeight: '700' },
});