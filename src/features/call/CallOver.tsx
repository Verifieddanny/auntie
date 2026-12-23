import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Auntie } from '@/features/auntie/Auntie';
import { Stage } from '@/features/onboarding/Stage';
import { nextCall } from '@/features/onboarding/time';
import { useSettings } from '@/features/settings/useSettings';
import type { Reply } from './script';

export function CallOver({ said, onDone }: { said: Reply[]; onDone: () => void }) {
    const { width } = useWindowDimensions();
    const minutes = useSettings((s) => s.minutes);

    useEffect(() => {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, []);

    return (
        <Stage
            title="Ka ọ dị, nwa m!"
            art={<Auntie mood="proud" width={width * 0.9} />}
            button="Done"
            onNext={onDone}>
            <Text style={styles.heading}>What you can say now</Text>
            <View>
                {said.map((r, i) => (
                    <Animated.View key={r.text} entering={FadeInDown.delay(500 + i * 200)} style={styles.word}>
                        <Text style={styles.igbo}>{r.text}</Text>
                        <Text style={styles.english}>{r.hint}</Text>
                    </Animated.View>
                ))}
            </View>
            <Text style={styles.next}>She calls again {nextCall(minutes)}.</Text>
        </Stage>
    );
}

const styles = StyleSheet.create({
    heading: { fontSize: 24, fontWeight: '800', color: '#14163A' },
    word: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#DADCE8',
    },
    igbo: { fontSize: 21, fontWeight: '700', color: '#14163A' },
    english: { fontSize: 16, fontWeight: '600', color: '#565874' },
    next: { fontSize: 16, fontWeight: '600', color: '#14163A' },
});