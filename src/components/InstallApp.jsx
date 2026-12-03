// "Install Pluto" card: one-tap install where the browser allows it (Android / Chrome / Edge),
// clear steps on iPhone (Share -> Add to Home Screen) and other browsers.
import { useEffect, useState } from 'react';
import { canPrompt, install, isIOS, isStandalone, onInstallChange } from '../pwa.js';

export default function InstallApp({ compact = false, toast }) {
  const [, tick] = useState(0);
  const [help, setHelp] = useState(false);
  useEffect(() => onInstallChange(() => tick(n => n + 1)), []);
  if (isStandalone()) return compact ? null : (
    <div className="install-card done"><img src="/icons/icon-192.png" alt="" /><div><b>Pluto is installed ✓</b><small>You’re using the app version.</small></div></div>
  );
  const go = async () => {
    if (canPrompt()) { const r = await install(); if (r === 'accepted') toast?.('Pluto is on your home screen 🎉'); return; }
    setHelp(true);
  };
  return (
    <>
      {compact
        ? <button className="lp-install" onClick={go}>📲 Get the app</button>
        : (
          <button className="install-card" onClick={go}>
            <img src="/icons/icon-192.png" alt="" />
            <div><b>Install Pluto on this phone</b><small>Opens full-screen like a real app · works offline · one tap from your home screen</small></div>
            <span className="install-go">Install</span>
          </button>
        )}
      {help && (
        <div className="scrim install-scrim" onClick={() => setHelp(false)}>
          <div className="sheet" onClick={e => e.stopPropagation()}>
            <div className="h2" style={{ marginBottom: 12 }}>Add Pluto to your home screen</div>
            {isIOS() ? (
              <ol className="install-steps">
                <li>Open this page in <b>Safari</b>.</li>
                <li>Tap the <b>Share</b> button <span className="ico">⬆︎</span> at the bottom of the screen.</li>
                <li>Scroll and tap <b>Add to Home Screen</b> <span className="ico">＋</span>.</li>
                <li>Tap <b>Add</b>. Pluto appears with your other apps.</li>
              </ol>
            ) : (
              <ol className="install-steps">
                <li>Open the browser menu <span className="ico">⋮</span> (top-right in Chrome).</li>
                <li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li>
                <li>Tap <b>Install</b>. Pluto appears with your other apps.</li>
              </ol>
            )}
            <button className="btn red" style={{ marginTop: 16 }} onClick={() => setHelp(false)}>Got it</button>
          </div>
        </div>
      )}
    </>
  );
}
