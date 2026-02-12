'use client';
import { useEffect, useState } from 'react';

export default function ProctorControls({ candidateExamId }) {
  const [violations, setViolations] = useState(0);

  useEffect(() => {
    // Warn and count tab changes
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setViolations(prev => prev + 1);
        alert('Do not switch tabs! This is being monitored.');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Request fullscreen on exam start
    const requestFullscreen = () => {
      const el = document.documentElement;
      if (el.requestFullscreen) el.requestFullscreen();
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      else if (el.msRequestFullscreen) el.msRequestFullscreen();
    };
    requestFullscreen();

    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  return (
    <div className="mb-4 border p-2 rounded bg-yellow-50">
      <p>Proctoring enabled: tab monitoring & fullscreen mode active</p>
      <p>Detected violations: {violations}</p>
    </div>
  );
}
