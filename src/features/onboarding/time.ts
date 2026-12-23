/** Turns minutes since midnight into a label: 1140 becomes "7:00 pm". */
export function formatTime(minutes: number) {
    const h = Math.floor(minutes / 60);
    const m = String(minutes % 60).padStart(2, '0');
    return `${((h + 11) % 12) + 1}:${m} ${h < 12 ? 'am' : 'pm'}`;
}

/** "today at 7:00 pm", or "tomorrow at…" if that time has already passed. */
export function nextCall(minutes: number) {
    const now = new Date();
    const passed = now.getHours() * 60 + now.getMinutes() >= minutes;
    return `${passed ? 'tomorrow' : 'today'} at ${formatTime(minutes)}`;
}