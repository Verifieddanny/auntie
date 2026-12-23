import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type Settings = {
    minutes: number; // when she calls, in minutes since midnight
    calls: number; // how many calls you've finished
    onboarded: boolean;
    setMinutes: (minutes: number) => void;
    finishCall: () => void;
    finishOnboarding: () => void;
    // in the Settings type
    hints: boolean; // show ideas for what to say
    toggleHints: () => void;
};

/** What the app remembers after you close it. */
export const useSettings = create<Settings>()(
    persist(
        (set) => ({
            minutes: 19 * 60, // 7:00 pm
            calls: 0,
            onboarded: false,
            setMinutes: (minutes) => set({ minutes }),
            finishCall: () => set((s) => ({ calls: s.calls + 1 })),
            finishOnboarding: () => set({ onboarded: true }),
            hints: true,
            toggleHints: () => set((s) => ({ hints: !s.hints })),
        }),
        {
            name: 'settings',
            // The "Sync" versions are ready at once, so the wrong time never flashes on screen.
            storage: createJSONStorage(() => ({
                getItem: (key) => Storage.getItemSync(key),
                setItem: (key, value) => Storage.setItemSync(key, value),
                removeItem: (key) => Storage.removeItemSync(key),
            })),
        },
    ),
);