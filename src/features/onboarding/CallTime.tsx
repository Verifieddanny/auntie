import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Clock } from './Clock';
import { Stage } from './Stage';
import { TimePicker } from './TimePicker';

type Props = { minutes: number; setMinutes: (m: number) => void; onNext: () => void };

export function CallTime({ minutes, setMinutes, onNext }: Props) {
    const { width } = useWindowDimensions();

    return (
        <Stage
            title="When should she call?"
            art={
                <View style={styles.art}>
                    <Clock minutes={minutes} width={width * 0.74} />
                </View>
            }
            button="Let her call me"
            onNext={onNext}>
            <TimePicker minutes={minutes} setMinutes={setMinutes} />
            <Text style={styles.note}>Your phone will ask to allow notifications. That’s how she rings you.</Text>
        </Stage>
    );
}

const styles = StyleSheet.create({
    art: { paddingBottom: 100 }, // lifts the clock above the panel
    note: { fontSize: 17, lineHeight: 23, textAlign: 'center', color: '#14163A' },
});