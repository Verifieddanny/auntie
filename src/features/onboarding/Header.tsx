import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const STEPS = [1, 2, 3, 4, 5];

export function Header({ step, onSkip }: { step: number; onSkip: () => void }) {
    const { top } = useSafeAreaInsets();

    return (
        <View style={[styles.header, { top }]}>
            <View accessible accessibilityLabel={`Step ${step} of 5`} style={styles.beads}>
                <View style={styles.string} />
                {STEPS.map((n) => (
                    <Animated.View
                        key={n}
                        style={[
                            styles.bead,
                            {
                                backgroundColor: n <= step ? '#F0472A' : '#FFFFFF',
                                transform: [{ scale: n === step ? 1.25 : 1 }],
                            },
                        ]}
                    />
                ))}
            </View>
            <Pressable accessibilityRole="button" onPress={onSkip} hitSlop={12}>
                <Text style={styles.skip}>Skip</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        position: 'absolute', left: 24, right: 24, height: 44, zIndex: 1,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    },
    beads: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    string: { position: 'absolute', left: 6, right: 6, height: 3, backgroundColor: '#14163A' },
    bead: {
        width: 20, height: 20, borderRadius: 10, borderWidth: 3, borderColor: '#14163A',
        transitionProperty: ['backgroundColor', 'transform'],
        transitionDuration: 300,
    },
    skip: { fontSize: 17, fontWeight: '700', color: '#14163A' },
});