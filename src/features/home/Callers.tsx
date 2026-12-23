import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

const LOCKED = [
    { name: 'Grandpa', after: 7 },
    { name: 'Market', after: 14 },
    { name: 'In-laws', after: 30 },
];

/** Auntie, and the people who will call once you've had enough practice. */
export function Callers({ calls }: { calls: number }) {
    return (
        <View style={styles.row}>
            <View style={styles.caller}>
                <View style={[styles.circle, styles.pink]}>
                    <Image source={require('@/assets/auntie/head-happy.webp')} style={styles.face} />
                </View>
                <Text style={styles.name}>Auntie</Text>
            </View>
            {LOCKED.map(({ name, after }) => {
                const left = after - calls;
                return (
                    <View key={name} accessible accessibilityLabel={`${name}, locked`} style={styles.caller}>
                        <View style={styles.circle}>
                            <SymbolView name={{ ios: 'lock.fill', android: 'lock', web: 'lock' }} size={24} tintColor="#7C7F9C" />
                        </View>
                        <Text style={[styles.name, styles.grey]}>{name}</Text>
                        <Text style={styles.left}>{left > 0 ? `${left} ${left === 1 ? 'call' : 'calls'}` : 'Soon'}</Text>
                    </View>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', justifyContent: 'space-between' },
    caller: { width: 76, alignItems: 'center' },
    circle: {
        width: 60, height: 60, borderRadius: 30, marginBottom: 6, overflow: 'hidden',
        backgroundColor: '#E6E7F0', alignItems: 'center', justifyContent: 'center',
    },
    pink: { backgroundColor: '#FF9DBF' },
    face: { position: 'absolute', width: 80, height: 96, left: -10, top: -10 },
    name: { fontSize: 14, fontWeight: '700', color: '#14163A' },
    grey: { color: '#565874' },
    left: { fontSize: 13, fontWeight: '600', color: '#565874' },
});