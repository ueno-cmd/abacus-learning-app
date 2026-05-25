import { useState } from 'react';
import type { AppMode } from './types/mode';
import { TopPage } from './pages/TopPage/TopPage';
import { TutorialPage } from './pages/TutorialPage/TutorialPage';
import { FreePracticePage } from './pages/FreePracticePage/FreePracticePage';
import { TimerPracticePage } from './pages/TimerPracticePage/TimerPracticePage';
import styles from './App.module.css';

export default function App() {
  const [mode, setMode] = useState<AppMode>('top');

  return (
    <div className={styles.app}>
      {mode === 'top' && <TopPage onSelectMode={setMode} />}
      {mode === 'tutorial' && <TutorialPage onBack={() => setMode('top')} />}
      {mode === 'freePractice' && <FreePracticePage onBack={() => setMode('top')} />}
      {mode === 'timerPractice' && <TimerPracticePage onBack={() => setMode('top')} />}
    </div>
  );
}
