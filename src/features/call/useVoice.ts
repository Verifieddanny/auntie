import { useAudioPlayer } from 'expo-audio';
import { useCallback, useEffect, useRef } from 'react';
import { Easing, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';

import type { Line } from './lines';

const PER_SECOND = 20; // mouth numbers per second of audio

/** Plays one of Auntie's lines, moves her mouth with it, then calls onDone. */
export function useVoice() {
    const player = useAudioPlayer(null);
    const onDone = useRef<(() => void) | null>(null);
    const waiting = useRef<Line | null>(null); // asked for, but not making sound yet
    const track = useSharedValue('');
    const position = useSharedValue(0); // seconds into the line

    useEffect(() => {
        const sub = player.addListener('playbackStatusUpdate', (status) => {
            // Start the mouth when the sound really starts, not when we ask for it.
            if (status.playing && waiting.current) {
                const length = waiting.current.mouth.length / PER_SECOND;
                const from = Math.min(status.currentTime, length);
                track.set(waiting.current.mouth);
                position.set(from);
                position.set(withTiming(length, { duration: (length - from) * 1000, easing: Easing.linear }));
                waiting.current = null;
            }
            if (status.didJustFinish && !waiting.current) {
                const next = onDone.current;
                onDone.current = null;
                next?.();
            }
        });
        return () => sub.remove();
    }, [player, position, track]);

    const say = useCallback(
        (line: Line, then: () => void) => {
            onDone.current = then;
            waiting.current = line;
            player.replace(line.audio);
            player.play();
        },
        [player],
    );

    // 0 is closed, 1 is wide open.
    const mouth = useDerivedValue(
        () => Number(track.get().charAt(Math.floor(position.get() * PER_SECOND)) || 0) / 9,
    );

    return { say, mouth };
}