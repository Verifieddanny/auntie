import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatTime } from './time';

type Props = { minutes: number; setMinutes: (m: number) => void };

export function TimePicker({ minutes, setMinutes }: Props) {
    const change = (by: number) => {
        const next = minutes + by;
        if (next < 5 * 60 || next > 23 * 60) return; // 5 am to 11 pm
        setMinutes(next);
        void Haptics.selectionAsync();
    };

    return (
        <View style={styles.row}>
            <Pressable accessibilityRole="button" accessibilityLabel="30 minutes earlier" onPress={() => change(-30)} style={styles.round}>
                <Text style={styles.sign}>−</Text>
            </Pressable>
            <Text style={styles.time}>{formatTime(minutes)}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="30 minutes later" onPress={() => change(30)} style={styles.round}>
                <Text style={styles.sign}>+</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    round: {
        width: 58, height: 58, borderRadius: 29, backgroundColor: '#E6E7F0',
        alignItems: 'center', justifyContent: 'center',
    },
    sign: { fontSize: 32, lineHeight: 36, fontWeight: '700', color: '#14163A' },
    time: { fontSize: 42, fontWeight: '800', color: '#14163A' },
});