// Offline-Speicher und Hinweis zum Installieren
if ('serviceWorker' in navigator) addEventListener('load', () => {
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active && r.active.postMessage('auffrischen')).catch(() => {});
});
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
{
  const alsApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const apfel = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let anfrage = null, kasten = null;
  const zu = () => { kasten && kasten.remove(); kasten = null; try { sessionStorage.setItem('rb.inst', '1'); } catch {} };
  const zeig = () => {
    let schon; try { schon = sessionStorage.getItem('rb.inst'); } catch {}
    if (alsApp || schon || kasten) return;
    if (!document.querySelector('[data-spiel]')) { setTimeout(zeig, 4000); return; } // nur auf der Startseite, nie im Spiel
    kasten = document.createElement('section'); kasten.id = 'inst'; kasten.setAttribute('aria-label', 'App installieren');
    kasten.innerHTML = '<div><h2>Als App installieren</h2>' + (anfrage ? '<p>Dann startet Rambazamba vom Home-Bildschirm, im Vollbild und ohne Internet.</p><button class="ja">Installieren</button>'
      : apfel ? '<ol><li>Öffne diese Seite in Safari.</li><li>Tippe auf <b>Teilen</b> (Quadrat mit Pfeil nach oben).</li><li>Wähle <b>Zum Home-Bildschirm</b> und dann <b>Hinzufügen</b>.</li></ol><p>Lege eure Profile erst in der installierten App an.</p>'
      : '<ol><li>Öffne das Menü vom Browser (drei Punkte).</li><li>Wähle <b>App installieren</b> oder <b>Zum Startbildschirm hinzufügen</b>.</li></ol>') + '<button class="nein">Jetzt nicht</button></div>';
    kasten.querySelector('.nein').onclick = zu;
    const ja = kasten.querySelector('.ja'); if (ja) ja.onclick = () => { anfrage.prompt(); zu(); };
    document.body.append(kasten);
  };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); anfrage = e; if (kasten) { kasten.remove(); kasten = null; } zeig(); });
  addEventListener('appinstalled', zu);
  addEventListener('click', e => { if (kasten && !kasten.contains(e.target)) zu(); }, true);
  if (matchMedia('(pointer: coarse)').matches) setTimeout(zeig, 1500);
}
