import { useEffect, useState } from 'react';
import { Bell, CirclePause, CirclePlay, RotateCcw, Timer } from 'lucide-react';

type Mode = 'focus' | 'short' | 'long' | 'custom';
const presets: Array<{ id: Mode; label: string; minutes: number }> = [
  { id: 'focus', label: 'Focus', minutes: 25 }, { id: 'short', label: 'Short break', minutes: 5 }, { id: 'long', label: 'Long break', minutes: 15 },
];

export default function FocusTimer() {
  const [mode, setMode] = useState<Mode>('focus');
  const [customMinutes, setCustomMinutes] = useState('10');
  const [remaining, setRemaining] = useState(25 * 60);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);

  const duration = mode === 'custom' ? Math.max(1, Math.min(180, Number(customMinutes) || 10)) * 60 : (presets.find((item) => item.id === mode)?.minutes ?? 25) * 60;

  useEffect(() => {
    if (!running || deadline === null) return;
    const tick = () => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(next);
      if (next === 0) {
        setRunning(false);
        setDeadline(null);
        setCompleted((count) => count + 1);
        try {
          if ('Notification' in window && Notification.permission === 'granted') new Notification('MINOAK timer', { body: 'Your timer has finished.' });
        } catch { /* Notifications are optional. */ }
      }
    };
    const interval = window.setInterval(tick, 250);
    tick();
    return () => window.clearInterval(interval);
  }, [running, deadline]);

  function choose(next: Mode) {
    setRunning(false);
    setDeadline(null);
    setMode(next);
    const nextDuration = next === 'custom' ? Math.max(1, Math.min(180, Number(customMinutes) || 10)) * 60 : (presets.find((item) => item.id === next)?.minutes ?? 25) * 60;
    setRemaining(nextDuration);
  }

  function startPause() {
    if (running) {
      setRunning(false);
      setDeadline(null);
      return;
    }
    const next = remaining > 0 ? remaining : duration;
    setRemaining(next);
    setDeadline(Date.now() + next * 1000);
    setRunning(true);
  }

  function reset() {
    setRunning(false);
    setDeadline(null);
    setRemaining(duration);
  }

  const minutes = Math.floor(remaining / 60).toString().padStart(2, '0');
  const seconds = (remaining % 60).toString().padStart(2, '0');
  const progress = duration ? 1 - remaining / duration : 0;

  return <div>
    <div className="workspace-title"><div><h2>Make a little room for focus.</h2><p>A calm Pomodoro timer for focused sessions and proper breaks. It keeps time while the tab is in the background.</p></div><span className="tool-icon"><Timer size={17}/></span></div>
    <div className="timer-panel">
      <div className="timer-modes">{presets.map((item) => <button key={item.id} type="button" className={mode === item.id ? 'timer-mode active' : 'timer-mode'} onClick={() => choose(item.id)} disabled={running}>{item.label}</button>)}<button type="button" className={mode === 'custom' ? 'timer-mode active' : 'timer-mode'} disabled={running} onClick={() => choose('custom')}>Custom</button></div>
      {mode === 'custom' && <div className="timer-custom"><label htmlFor="timer-custom-minutes" className="field-label">Minutes (1–180)</label><input className="field" id="timer-custom-minutes" type="number" min="1" max="180" value={customMinutes} disabled={running} onChange={(event) => { setCustomMinutes(event.target.value); setRemaining(Math.max(1, Math.min(180, Number(event.target.value) || 10)) * 60); }}/></div>}
      <div className="timer-face" aria-live="off"><span>{minutes}:{seconds}</span><small>{running ? 'IN SESSION' : remaining === 0 ? 'COMPLETE' : 'READY WHEN YOU ARE'}</small><div className="timer-track"><span style={{ width: progress * 100 + '%' }}/></div></div>
      <div className="timer-actions"><button className="primary-button" type="button" onClick={startPause}>{running ? <CirclePause size={17}/> : <CirclePlay size={17}/>} {running ? 'Pause' : remaining === 0 ? 'Start again' : 'Start session'}</button><button className="secondary-button" type="button" onClick={reset}><RotateCcw size={14}/> Reset</button></div>
      <p className="timer-completed"><Bell size={13}/> Sessions completed this visit: <strong>{completed}</strong></p>
    </div>
    <p className="privacy-note">The timer runs in this tab and is not synced to a server. Browser notifications are optional and only used when permission has already been granted.</p>
  </div>;
}
