import { useEffect, useState } from 'react';

export default function InstallApp() {
  const [prompt, setPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    const display = window.matchMedia('(display-mode: standalone)');
    const sync = () => setInstalled(display.matches || navigator.standalone === true);
    const ready = event => { event.preventDefault(); setPrompt(event); };
    const done = () => { setInstalled(true); setPrompt(null); };
    sync();
    display.addEventListener('change', sync);
    window.addEventListener('beforeinstallprompt', ready);
    window.addEventListener('appinstalled', done);
    return () => {
      display.removeEventListener('change', sync);
      window.removeEventListener('beforeinstallprompt', ready);
      window.removeEventListener('appinstalled', done);
    };
  }, []);
  if (installed) return null;
  const install = async () => {
    if (!prompt) return;
    try {
      await prompt.prompt();
      const result = await prompt.userChoice;
      if (result.outcome === 'accepted') setInstalled(true);
    } catch (error) {
      console.warn('Install prompt unavailable:', error);
    } finally { setPrompt(null); }
  };
  return (
    <section aria-label="Install NineLives Studio" style={{ padding: '28px 24px', background: '#f5f3eb', color: '#0e1411', textAlign: 'center' }}>
      <h2 style={{ fontSize: 21, marginBottom: 8 }}>Keep NineLives close</h2>
      <p style={{ fontSize: 14, marginBottom: 12 }}>Add our free app to your home screen for studios, booking enquiries and payments. Internet connection required.</p>
      {prompt && <button onClick={install} style={{ padding: '12px 24px', borderRadius: 30, border: 0, background: '#6e7b4d', color: '#fff', cursor: 'pointer', font: 'inherit', marginBottom: 12 }}>Install NineLives</button>}
      <details style={{ maxWidth: 560, margin: '0 auto', fontSize: 14 }}>
        <summary style={{ cursor: 'pointer' }}>How to add to your home screen</summary>
        <p style={{ marginTop: 12 }}><strong>iPhone or iPad:</strong> Open this website in Safari, tap Share, then Add to Home Screen.</p>
        <p><strong>Android:</strong> Open this website in Chrome, open the menu and choose Install app or Add to Home screen.</p>
      </details>
    </section>
  );
}
