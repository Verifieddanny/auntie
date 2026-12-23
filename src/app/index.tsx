import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { CallTime } from '@/features/onboarding/CallTime';
import { FirstCall } from '@/features/onboarding/FirstCall';
import { Header } from '@/features/onboarding/Header';
import { Level } from '@/features/onboarding/Level';
import { Meet } from '@/features/onboarding/Meet';
import { Reactions } from '@/features/onboarding/Reactions';
import { useSettings } from '@/features/settings/useSettings';

export default function Onboarding() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [room, setRoom] = useState('#FFC531'); // the background colour
    const { minutes, setMinutes, finishOnboarding } = useSettings();
    const [seen] = useState(() => useSettings.getState().onboarded); // checked once, when the app opens

    const leave = (to: '/home' | '/call') => {
        finishOnboarding();
        router.replace(to);
    };
    const goTo = (next: number, color: string) => {
        setStep(next);
        setRoom(color);
    };

    if (seen) return <Redirect href="/home" />;

    return (
        <Animated.View style={[styles.screen, { backgroundColor: room }]}>
            <Header step={step} onSkip={() => leave('/home')} />
            {step === 1 && <Meet onNext={() => goTo(2, '#8FD3FF')} />}
            {step === 2 && <Reactions onNext={() => goTo(3, '#FF9DBF')} setRoom={setRoom} />}
            {step === 3 && <Level onNext={() => goTo(4, '#8FD3FF')} />}
            {step === 4 && (
                <CallTime minutes={minutes} setMinutes={setMinutes} onNext={() => goTo(5, '#FFC531')} />
            )}
            {step === 5 && <FirstCall minutes={minutes} onNext={() => leave('/call')} />}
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