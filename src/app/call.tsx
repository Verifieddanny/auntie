import { setAudioModeAsync } from 'expo-audio';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { CallOver } from '@/features/call/CallOver';
import { Ringing } from '@/features/call/Ringing';
import type { Reply } from '@/features/call/script';
import { Talking } from '@/features/call/Talking';
import { useSettings } from '@/features/settings/useSettings';

export default function Call() {
    const router = useRouter();
    const finishCall = useSettings((s) => s.finishCall);
    const [stage, setStage] = useState<'ringing' | 'talking' | 'over'>('ringing');
    const [said, setSaid] = useState<Reply[]>([]);
    const [room, setRoom] = useState('#FFC531');

    const goHome = () => router.replace('/home');

    const endCall = (replies: Reply[]) => {
        setSaid(replies);
        setStage('over');
        finishCall();
    };

    useEffect(() => {
        void setAudioModeAsync({ playsInSilentMode: true }); // she speaks even on silent
    }, []);

    return (
        <Animated.View style={[styles.screen, { backgroundColor: room }]}>
            {stage === 'ringing' && <Ringing onPickUp={() => setStage('talking')} onDecline={goHome} />}
            {stage === 'talking' && <Talking setRoom={setRoom} onEnd={endCall} />}
            {stage === 'over' && <CallOver said={said} onDone={goHome} />}
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1, overflow: 'hidden',
        transitionProperty: 'backgroundColor',
        transitionDuration: 400,
    },
});