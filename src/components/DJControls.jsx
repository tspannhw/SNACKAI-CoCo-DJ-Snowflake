import { useState, useEffect } from 'react';

export function Turntable({ title, isPlaying, onToggle, color, children }) {
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setRotation(prev => (prev + 3) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className="dj-turntable">
      <div className="dj-turntable-title">{title}</div>
      <div 
        className={`dj-vinyl ${isPlaying ? 'spinning' : ''}`}
        style={{ 
          transform: `rotate(${rotation}deg)`,
          '--accent': color 
        }}
        onClick={onToggle}
      >
        <div className="dj-vinyl-label" style={{ 
          background: `linear-gradient(135deg, ${color}, #a855f7)` 
        }} />
      </div>
      {children}
    </div>
  );
}

export function VUMeter({ levels }) {
  const segments = 8;
  
  return (
    <div className="dj-vu-meter">
      {[0, 1].map(channel => (
        <div key={channel} className="dj-vu-bar">
          {Array.from({ length: segments }).map((_, i) => {
            const isActive = i < levels[channel];
            const colorClass = i < 4 ? 'green' : i < 6 ? 'yellow' : 'red';
            return (
              <div 
                key={i} 
                className={`dj-vu-segment ${isActive ? 'active' : ''} ${colorClass}`}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function Fader({ label, value, onChange, color = 'var(--dj-accent-green)' }) {
  return (
    <div className="dj-fader">
      <div className="dj-fader-track">
        <div 
          className="dj-fader-fill" 
          style={{ 
            height: `${value}%`,
            background: `linear-gradient(0deg, ${color}, var(--dj-accent-blue))`
          }}
        />
      </div>
      <div className="dj-fader-label">{label}</div>
    </div>
  );
}

export function Mixer({ faders, vuLevels }) {
  return (
    <div className="dj-mixer">
      <div className="dj-mixer-title">Control Center</div>
      <VUMeter levels={vuLevels} />
      <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '1rem' }}>
        {faders.map((fader, i) => (
          <Fader key={i} {...fader} />
        ))}
      </div>
    </div>
  );
}
