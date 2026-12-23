import { StyleSheet, Text, useWindowDimensions } from 'react-native';

import { WavingAuntie } from '@/features/auntie/WavingAuntie';
import { Stage } from './Stage';

export function Meet({ onNext }: { onNext: () => void }) {
    const { width } = useWindowDimensions();

    return (
        <Stage
            title="Meet your new auntie"
            art={<WavingAuntie width={width} />}
            button="Say hello"
            onNext={onNext}>
            <Text style={styles.body}>
                She calls you once a day and speaks Igbo. You pick up and answer. It takes about a minute.
            </Text>
        </Stage>
    );
}

const styles = StyleSheet.create({
    body: { fontSize: 19, lineHeight: 26, color: '#14163A' },
});