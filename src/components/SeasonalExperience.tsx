import React, { useEffect, useState } from 'react';

interface SeasonalExperienceProps {
  active: boolean;
}

export const SeasonalExperience: React.FC<SeasonalExperienceProps> = ({ active }) => {
  const [introVisible, setIntroVisible] = useState(false);
  const [fireworks, setFireworks] = useState(false);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; delay: number; hue: number; drift: number }>>([]);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    if (window.sessionStorage.getItem('of-diwali-intro-seen') === '1') return;
    const timer = window.setTimeout(() => {
      window.sessionStorage.setItem('of-diwali-intro-seen', '1');
      setIntroVisible(true);
      window.setTimeout(() => setIntroVisible(false), 5300);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [active]);

  const launchFireworks = () => {
    if (fireworks) return;
    const sparks = Array.from({ length: 64 }, (_, id) => ({
      id,
      x: 4 + Math.random() * 92,
      delay: Math.random() * 0.65,
      hue: [28, 42, 350, 18, 52][Math.floor(Math.random() * 5)],
      drift: (Math.random() - 0.5) * 160,
    }));
    setParticles(sparks);
    setFireworks(true);

    // Short celebratory crackle and rising whistle. Audio starts only after a visitor click.
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const context = new AudioContextClass();
        const master = context.createGain();
        master.gain.setValueAtTime(0.0001, context.currentTime);
        master.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.04);
        master.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 1.9);
        master.connect(context.destination);
        for (let i = 0; i < 9; i++) {
          const start = context.currentTime + i * 0.19;
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          oscillator.type = i % 2 ? 'triangle' : 'sawtooth';
          oscillator.frequency.setValueAtTime(520 + Math.random() * 900, start);
          oscillator.frequency.exponentialRampToValueAtTime(90 + Math.random() * 100, start + 0.16);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.exponentialRampToValueAtTime(0.7, start + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
          oscillator.connect(gain);
          gain.connect(master);
          oscillator.start(start);
          oscillator.stop(start + 0.2);
        }
        window.setTimeout(() => context.close().catch(() => undefined), 2200);
      }
    } catch {
      // Visual celebration still works if browser audio is unavailable.
    }

    window.setTimeout(() => {
      setFireworks(false);
      setParticles([]);
    }, 2200);
  };

  if (!active) return null;

  return (
    <>
      <div className="diwali-wish-strip" aria-label="Diwali greeting">
        <span>🪔</span><strong>HAPPY DIWALI</strong><span>May your world glow with joy, light &amp; new beginnings</span><span>✦</span>
      </div>

      <button type="button" className="diwali-fireworks-button" onClick={launchFireworks} disabled={fireworks} aria-label="Celebrate Diwali with fireworks">
        <span className="diwali-fireworks-icon">🎆</span>
        <span>{fireworks ? 'Celebrating…' : 'Celebrate'}</span>
      </button>

      {fireworks && (
        <div className="diwali-fireworks-layer" aria-hidden="true">
          {particles.map((particle) => (
            <i key={particle.id} style={{ left: particle.x + '%', animationDelay: particle.delay + 's', '--spark-hue': particle.hue, '--spark-drift': particle.drift + 'px' } as React.CSSProperties} />
          ))}
        </div>
      )}

      {introVisible && (
        <div className="diwali-intro" role="dialog" aria-label="Happy Diwali from OUTFIT FEVER">
          <div className="diwali-intro-stars" />
          <div className="diwali-intro-marigolds" aria-hidden="true">✿　✽　✿　✽　✿</div>
          <div className="diwali-intro-diya-scene">
            <div className="diwali-intro-halo" />
            <svg className="diwali-intro-diya" viewBox="0 0 520 300" role="img" aria-label="A glowing Diwali diya">
              <defs>
                <linearGradient id="diyaGold" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#FFF0B3"/><stop offset=".42" stopColor="#E7A33C"/><stop offset="1" stopColor="#8C3D16"/></linearGradient>
                <radialGradient id="diyaFlame"><stop offset="0" stopColor="#FFFCE0"/><stop offset=".45" stopColor="#FFD86C"/><stop offset="1" stopColor="#F07822" stopOpacity=".05"/></radialGradient>
                <filter id="diyaGlow"><feGaussianBlur stdDeviation="14"/></filter>
              </defs>
              <ellipse cx="260" cy="250" rx="180" ry="22" fill="#E8A64C" opacity=".2" />
              <path d="M100 174 Q260 245 420 174 Q390 274 260 278 Q130 274 100 174Z" fill="url(#diyaGold)" stroke="#FFE4A1" strokeWidth="5"/>
              <path d="M126 186 Q260 224 394 186" fill="none" stroke="#FFF0BC" strokeWidth="4" opacity=".8"/>
              <path d="M226 170 C210 120 236 70 260 18 C287 72 310 120 284 170 Q260 197 226 170Z" fill="url(#diyaFlame)"/>
              <path d="M246 166 C237 130 253 92 261 69 C278 116 283 145 267 168 Q256 179 246 166Z" fill="#FFF4C4"/>
              <ellipse cx="260" cy="116" rx="50" ry="70" fill="#FFB43D" opacity=".45" filter="url(#diyaGlow)"/>
              <path d="M248 177 Q260 160 273 177" stroke="#4A2615" strokeWidth="9" strokeLinecap="round" fill="none"/>
              <circle cx="155" cy="220" r="5" fill="#FFF0B3"/><circle cx="365" cy="220" r="5" fill="#FFF0B3"/>
            </svg>
          </div>
          <div className="diwali-intro-brand">
            <span className="diwali-intro-overline">A FESTIVAL OF LIGHT · A CELEBRATION OF STYLE</span>
            <div className="diwali-intro-logo">OUTFIT <b>/</b> FEVER</div>
            <div className="diwali-intro-subtitle">CURATED AMAZON LOOKBOOK</div>
            <div className="diwali-intro-greeting">WISHING YOU A BRIGHT &amp; BEAUTIFUL DIWALI</div>
          </div>
          <button type="button" className="diwali-intro-skip" onClick={() => setIntroVisible(false)}>Skip intro ×</button>
        </div>
      )}
    </>
  );
};
