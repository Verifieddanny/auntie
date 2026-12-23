import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Auntie } from '@/features/auntie/Auntie';
import { Callers } from '@/features/home/Callers';
import { Stage } from '@/features/onboarding/Stage';
import { formatTime } from '@/features/onboarding/time';
import { TimePicker } from '@/features/onboarding/TimePicker';
import { useSettings } from '@/features/settings/useSettings';

export default function Home() {
    const router = useRouter();
    const { width } = useWindowDimensions();
    const { minutes, calls, setMinutes } = useSettings();
    const [editing, setEditing] = useState(false); // changing the time

    return (
        <View style={styles.screen}>
            <Stage
                title={`Auntie is calling at ${formatTime(minutes)}`}
                art={<Auntie mood={editing ? 'listening' : 'happy'} width={width} />}
                button={editing ? 'Done' : 'Call me now'}
                onNext={() => (editing ? setEditing(false) : router.replace('/call'))}
                side={editing ? undefined : { text: 'Change time', onPress: () => setEditing(true) }}>
                <Animated.View key={String(editing)} entering={FadeIn} style={styles.content}>
                    {editing ? (
                        <>
                            <Text style={styles.label}>When should she call?</Text>
                            <TimePicker minutes={minutes} setMinutes={setMinutes} />
                        </>
                    ) : (
                        <Callers calls={calls} />
                    )}
                </Animated.View>
            </Stage>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, overflow: 'hidden', backgroundColor: '#FFC531' },
    content: { height: 104, justifyContent: 'space-between' }, // same height, so the panel doesn't jump
    label: { fontSize: 17, fontWeight: '600', textAlign: 'center', color: '#565874' },
});