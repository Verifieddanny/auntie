import {
    RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder,
} from 'expo-audio';
import { useCallback, useEffect, useRef } from 'react';
import { useSharedValue } from 'react-native-reanimated';

// Loudness in decibels. Closer to 0 is louder.
const QUIET_DB = -45;
const LOUD_DB = -10;
const PAUSE_MS = 1200; // stay quiet this long and she knows you've finished
const MAX_MS = 8000;

/** Listens to you, and moves `level` between 0 and 1 with your voice. */
export function useListening() {
    const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
    const level = useSharedValue(0);
    const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

    useEffect(() => () => clearInterval(timer.current), []);


    /** Resolves when you stop talking: 'heard', 'silence', or 'blocked' if the mic isn't allowed. */
    /** Waits until you stop talking, then gives back the recording, or null if you said nothing. */
    const listen = useCallback(async () => {
        const { granted } = await requestRecordingPermissionsAsync(); // 👈 change 1
        if (!granted) throw new Error('The microphone is not allowed');

        await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
        await recorder.prepareToRecordAsync();
        recorder.record();

        const started = Date.now();
        let lastVoice = 0;
        await new Promise<void>((finish) => {
            timer.current = setInterval(() => {
                const now = Date.now();
                const db = recorder.getStatus().metering ?? -160;
                const loud = Math.min(1, Math.max(0, (db - QUIET_DB) / (LOUD_DB - QUIET_DB)));
                level.set(loud);
                if (loud > 0.25) lastVoice = now;

                const paused = lastVoice > 0 && now - lastVoice > PAUSE_MS;
                if (paused || now - started > MAX_MS) {
                    clearInterval(timer.current);
                    finish();
                }
            }, 60);
        });

        level.set(0);
        await recorder.stop();
        // Give the speaker back, or Auntie sounds quiet and far away.
        await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
        return lastVoice > 0 ? recorder.uri : null;
    }, [level, recorder]);

    return { listen, level };
}