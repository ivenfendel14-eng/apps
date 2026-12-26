// Startbildschirm, Profile, Vorbereitung, Ergebnis, Bestenliste, eigene Karten
function fotoKlein(datei) {
  return new Promise((ok, nein) => {
    const u = URL.createObjectURL(datei), im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 200; const s = Math.min(im.width, im.height); c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 200, 200); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .8)); };
    im.onerror = () => { URL.revokeObjectURL(u); nein(); }; im.src = u;
  });
}
function ProfilDialog({ p, zu }) {
  const { db, setDb, melde } = useApp();
  const [name, setName] = useState(p.name || ''), [avatar, setAvatar] = useState(p.avatar || AVATARE[zufall(24)]), [foto, setFoto] = useState(p.foto || null), [weg, setWeg] = useState(false);
  const gut = name.trim();
  const speichern = e => { e.preventDefault(); if (!gut) return; const neu = { siege: 0, ...p, id: p.id || neueId(), name: gut, avatar, foto };
    setDb(d => ({ ...d, profile: p.id ? d.profile.map(x => x.id === p.id ? { ...x, name: gut, avatar, foto } : x) : [...d.profile, neu], aktiv: p.id ? d.aktiv : [...d.aktiv, neu.id] })); zu(); };
  return html`<${Dialog} titel=${p.id ? 'Profil bearbeiten' : 'Neues Profil'} zu=${zu}><form onSubmit=${speichern} class="flex flex-col gap-4">
    <div class="flex items-center gap-4"><${Bild} p=${{ avatar, foto }} s=${88} /><label class="flex-1 min-w-0"><span class="text-matt">Name</span><input id="profilname" value=${name} onInput=${e => setName(e.target.value)} maxlength="16" autocomplete="off" class="mt-1 w-full min-h-12 rounded-xl bg-nacht border border-kante px-4 text-lg" /></label></div>
    <label class="druck flex items-center justify-center gap-2 min-h-12 rounded-2xl border border-kante font-bold cursor-pointer focus-within:outline-3">Foto aufnehmen oder auswählen<input id="profilfoto" type="file" accept="image/*" class="sr-only" onChange=${async e => { const f = e.target.files[0]; if (f) try { setFoto(await fotoKlein(f)); } catch { melde('Dieses Bild geht leider nicht. Nimm ein anderes.'); } e.target.value = ''; }} /></label>
    <div class="grid grid-cols-6 gap-2">${AVATARE.map(a => html`<button type="button" key=${a} aria-label=${'Avatar ' + a} aria-pressed=${!foto && a === avatar} onClick=${() => { setAvatar(a); setFoto(null); }} class="aspect-square rounded-xl text-3xl" style=${{ background: !foto && a === avatar ? AKZENT[0] : 'var(--color-nacht)' }}>${a}</button>`)}</div>
    <${Knopf} type="submit" disabled=${!gut} icon="Check">Speichern<//>
    ${p.id && html`<button type="button" class="min-h-11 text-[#ff9aa5] underline" onClick=${() => { if (!weg) return setWeg(true); setDb(d => ({ ...d, profile: d.profile.filter(x => x.id !== p.id), aktiv: d.aktiv.filter(i => i !== p.id) })); zu(); }}>${weg ? 'Wirklich löschen? Siege gehen verloren' : 'Profil löschen'}</button>`}
  </form><//>`;
}
const Seg = ({ w, wert, setze, farbe = AKZENT, label }) => html`<div role="group" aria-label=${label} class="flex gap-1 rounded-2xl bg-nacht p-1">${w.map(([v, t]) => html`<button key=${String(v)} aria-pressed=${v === wert} onClick=${() => { Ton.tipp(); setze(v); }} class="flex-1 min-h-11 px-2 rounded-xl font-bold leading-tight" style=${v === wert ? { ...verlauf(farbe), color: DUNKEL } : {}}>${t}</button>`)}</div>`;

function Start({ waehle }) {
  const { db, setDb } = useApp(); const [frage, setFrage] = useState(false);
  const setze = l => l === 'w' && db.stufe !== 'w' ? setFrage(true) : setDb(d => ({ ...d, stufe: l }));
  return html`<div class="flex flex-col gap-3">
    <section class="flex flex-col gap-1"><${Seg} label="Stufe" wert=${db.stufe} setze=${setze} w=${Object.entries(STUFEN).map(([k, v]) => [k, v.name])} />
      <button role="switch" aria-checked=${db.strafen} onClick=${() => { Ton.tipp(); setDb(d => ({ ...d, strafen: !d.strafen })); }} class="flex items-center gap-3 min-h-11 px-1 text-left"><span class="flex-1">Strafen für Verlierer</span>
        <span class="w-12 h-7 rounded-full p-1 transition-colors" style=${{ background: db.strafen ? AKZENT[0] : 'var(--color-kante)' }}><span class="block size-5 rounded-full bg-hell transition-transform" style=${{ transform: db.strafen ? 'translateX(20px)' : '' }}></span></span></button></section>
    ${GRUPPEN.map(([titel, ids]) => html`<section key=${titel}><h2 class="font-bold mb-1.5 px-1">${titel}</h2><div class="grid grid-cols-2 gap-2">${ids.map(i => { const s = SPIELE.find(x => x.id === i); return html`<button key=${i} data-spiel=${i} onClick=${() => { Ton.tipp(); waehle(s); }} class="druck kachel flex items-center rounded-2xl px-4 min-h-[3.9rem] text-left" style=${{ background: s.ton, animationDelay: `${SPIELE.indexOf(s) * 25}ms` }}><span class="font-bold text-[1.05rem] leading-tight text-balance">${s.name}</span></button>`; })}</div></section>`)}
    ${frage && html`<${Dialog} titel="Stufe Wild?" zu=${() => setFrage(false)}><p class="text-lg">Hier wird es ehrlich und mutig. Spielt nur, wenn alle Lust darauf haben. Passen ist immer erlaubt.</p><${Knopf} farbe=${STUFEN.w.farbe} icon="Flame" onClick=${() => { setDb(d => ({ ...d, stufe: 'w' })); setFrage(false); }}>Alle sind dabei<//><//>`}</div>`;
}

function Spieler() {
  const { db } = useApp(); const [d, setD] = useState(null);
  return html`<div class="flex flex-col gap-5"><${Titel}>Eure Profile<//>
    ${!db.profile.length && html`<p class="text-lg text-matt">Lege für jeden ein Profil an. Name und Foto bleiben auf diesem Handy gespeichert.</p>`}
    <div class="grid grid-cols-3 gap-3">${db.profile.map(p => html`<button key=${p.id} onClick=${() => setD(p)} class="druck flex flex-col items-center gap-2 rounded-2xl bg-karte p-3"><${Bild} p=${p} s=${68} /><b class="max-w-full truncate">${p.name}</b><span class="text-matt text-sm">${p.siege} ${p.siege === 1 ? 'Sieg' : 'Siege'}</span></button>`)}
      <button onClick=${() => setD({})} class="druck flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-kante p-3 min-h-36 font-bold"><span class="text-4xl leading-none font-medium">+</span>Neu</button></div>
    ${d && html`<${ProfilDialog} p=${d} zu=${() => setD(null)} />`}</div>`;
}

function Beste() {
  const { db, setDb } = useApp(); const [weg, setWeg] = useState(false);
  const l = [...db.profile].sort((a, b) => b.siege - a.siege), max = Math.max(1, ...l.map(p => p.siege));
  return html`<div class="flex flex-col gap-5"><${Titel}>Bestenliste<//>
    ${!l.some(p => p.siege) ? html`<p class="text-lg text-matt">Noch keine Siege. Spielt eine Runde, dann steht hier, wer vorne liegt.</p>` : html`<ol class="grid gap-3">${l.map((p, i) => html`<li key=${p.id} class="relative overflow-hidden rounded-2xl bg-karte"><div class="absolute inset-y-0 left-0" style=${{ width: `${p.siege / max * 100}%`, background: `color-mix(in oklab, ${['#ffb300', '#4cc3ff', '#5fe08f', '#c79bff', '#ff8a3d'][i % 5]} 60%, #1a0a24)` }}></div><div class="relative flex items-center gap-3 p-3"><span class="font-bold text-xl w-8 text-center">${i + 1}</span><${Bild} p=${p} s=${i ? 48 : 64} /><b class="flex-1 truncate text-lg">${p.name}</b><span class="font-bold text-xl">${p.siege}</span></div></li>`)}</ol>
    <button class="min-h-11 text-matt underline" onClick=${() => { if (!weg) return setWeg(true); setDb(d => ({ ...d, profile: d.profile.map(p => ({ ...p, siege: 0 })) })); setWeg(false); }}>${weg ? 'Wirklich alle Siege auf null setzen?' : 'Zurücksetzen'}</button>`}</div>`;
}

const FELDER = { impostor: ['Geheimes Wort', 'Ähnliches Wort'], stirn: ['Begriff'], tabu: ['Begriff', 'Tabu-Wort 1', 'Tabu-Wort 2', 'Tabu-Wort 3', 'Tabu-Wort 4'], luegner: ['Frage für alle', 'Frage für den Lügner'], fake: ['Behauptung', 'Erklärung'], eher: ['Wer würde eher …'], nenne: ['Nenne drei …'], bombe: ['Thema'], wop: ['Text'], nie: ['Ich hab noch nie …'], dilemma: ['Auswahl A', 'Auswahl B'] };
const FELDSTIL = 'mt-1 w-full min-h-12 rounded-xl bg-nacht border border-kante px-4 text-base';
function Eigene() {
  const { db, setDb, melde } = useApp();
  const [sp, setSp] = useState('stirn'), [l, setL] = useState(db.stufe), [c, setC] = useState('alltag'), [x, setX] = useState('w'), [t, setT] = useState([]);
  const f = FELDER[sp], voll = f.every((_, i) => (t[i] || '').trim()), meine = db.eigene.filter(e => e.sp === sp);
  const wechsel = v => { setSp(v); setT([]); setX(v === 'fake' ? 'R' : 'w'); };
  const kats = Object.entries(KATEGORIEN);
  return html`<div class="flex flex-col gap-5"><${Titel}>Eigene Karten<//>
    <form class="flex flex-col gap-4 rounded-2xl bg-karte p-4" onSubmit=${e => { e.preventDefault(); if (!voll) return; const k = { id: neueId(), sp, l, t: f.map((_, i) => t[i].trim()) }; if (MIT_KAT.includes(sp)) k.c = c; if (sp === 'wop' || sp === 'fake') k.x = x; setDb(d => ({ ...d, eigene: [k, ...d.eigene] })); setT([]); Ton.richtig(); melde('Karte gespeichert'); }}>
      <label>Spiel<select id="kartenspiel" value=${sp} onChange=${e => wechsel(e.target.value)} class=${FELDSTIL}>${SPIELE.filter(s => FELDER[s.id]).map(s => html`<option key=${s.id} value=${s.id}>${s.name}</option>`)}</select></label>
      <${Seg} label="Stufe" wert=${l} setze=${v => l !== v && setL(v)} w=${Object.entries(STUFEN).map(([k, v]) => [k, v.name])} />
      ${MIT_KAT.includes(sp) && html`<label>Kategorie<select id="kartenkat" value=${c} onChange=${e => setC(e.target.value)} class=${FELDSTIL}>${kats.map(([k, v]) => html`<option key=${k} value=${k}>${v}</option>`)}</select></label>`}
      ${sp === 'wop' && html`<${Seg} label="Art" wert=${x} setze=${setX} w=${[['w', 'Wahrheit'], ['p', 'Pflicht']]} />`}
      ${sp === 'fake' && html`<${Seg} label="Richtig oder falsch" wert=${x} setze=${setX} w=${[['F', 'Fake'], ['R', 'Fakt']]} />`}
      ${f.map((n, i) => html`<label key=${sp + i}>${n}<input id=${'karte' + i} maxlength="160" autocomplete="off" value=${t[i] || ''} onInput=${e => { const n = [...t]; n[i] = e.target.value; setT(n); }} class=${FELDSTIL} /></label>`)}
      <${Knopf} type="submit" icon="Plus" disabled=${!voll}>Karte speichern<//></form>
    <h3 class="font-bold text-lg">${meine.length ? `Deine Karten für dieses Spiel (${meine.length})` : 'Für dieses Spiel hast du noch keine Karten.'}</h3>
    <ul class="grid gap-2">${meine.map(k => html`<li key=${k.id} class="flex items-center gap-3 rounded-2xl bg-karte p-2 pl-4"><span class="flex-1 min-w-0 [overflow-wrap:anywhere]"><b>${k.t[0]}</b>${k.t[1] ? html`<br /><span class="text-matt text-sm">${k.t.slice(1).join(', ')}</span>` : ''}<br /><span class="text-matt text-sm">${STUFEN[k.l].name}</span></span><button aria-label=${'Löschen: ' + k.t[0]} class="grid place-items-center size-11 rounded-full bg-kante" onClick=${() => setDb(d => ({ ...d, eigene: d.eigene.filter(y => y.id !== k.id) }))}><${Icon} n="Trash2" s=${20} /></button></li>`)}</ul></div>`;
}

const optWerte = (s, db) => { const o = {}; (s.opt || []).forEach(x => { const v = (db.opt[s.id] || {})[x.id]; o[x.id] = v === undefined ? x.def : v; }); return o; };
function Vorbereitung({ s, los, zurueck, gaeste, setGaeste, teams, setTeams }) {
  const { db, setDb } = useApp(); const [neu, setNeu] = useState(false), [tz, setTz] = useState(2);
  const alle = [...db.profile, ...gaeste], da = alle.filter(p => db.aktiv.includes(p.id)), o = optWerte(s, db);
  const setAktiv = f => { setTeams(null); setDb(d => ({ ...d, aktiv: f(d.aktiv) })); };
  const karten = s.id === 'werwolf' ? 1 : stapel(s.id, db).length, alleAn = alle.length > 0 && da.length === alle.length;
  const min = o.anzahl ? o.anzahl * 2 + 1 : s.min;
  const fehlt = da.length < min ? `Noch ${min - da.length} ${min - da.length === 1 ? 'Person' : 'Leute'} auswählen` : s.max && da.length > s.max ? `Höchstens ${s.max} Leute` : !karten ? 'Wähle mindestens eine Kategorie mit Karten' : null;
  return html`<div class="min-h-dvh flex flex-col"><header class="bunt px-5 pt-3 pb-6 rounded-b-3xl"><button aria-label="Zurück" onClick=${zurueck} class="grid place-items-center size-11 -ml-2 rounded-full"><${Icon} n="ArrowLeft" /></button>
      <h1 class="font-bold text-4xl leading-tight mt-1 mb-2">${s.name}</h1><p class="font-medium">${s.regel}</p></header>
    <main class="flex flex-1 flex-col gap-4 p-5 pb-32">${o.anzahl && html`<section class="flex flex-col gap-3"><h2 class="font-medium text-lg">Wie viele Impostor?</h2><${Seg} label="Wie viele Impostor?" wert=${o.anzahl} setze=${v => setDb(d => ({ ...d, opt: { ...d.opt, [s.id]: { ...d.opt[s.id], anzahl: v } } }))} w=${[[1, '1'], [2, '2'], [3, '3']]} /></section>`}
      <section class="flex flex-col gap-3"><div class="flex items-center justify-between gap-2"><h2 class="font-medium text-lg">Wer spielt mit? (${da.length})</h2>${alle.length > 0 && html`<button class="min-h-11 px-2 underline" onClick=${() => setAktiv(() => alleAn ? [] : alle.map(p => p.id))}>${alleAn ? 'Keinen' : 'Alle auswählen'}</button>`}</div>
        <div class="grid grid-cols-4 gap-2">${alle.map(p => { const an = db.aktiv.includes(p.id); return html`<button key=${p.id} data-person aria-pressed=${an} onClick=${() => { Ton.tipp(); setAktiv(a => an ? a.filter(i => i !== p.id) : [...a, p.id]); }} class="druck relative flex flex-col items-center gap-1 rounded-2xl p-2 pt-3 border-2" style=${{ borderColor: an ? (teams && p.id in teams ? TEAMFARBEN[teams[p.id]] : s.farbe[0]) : 'transparent', background: an ? 'var(--color-karte)' : 'transparent', opacity: an ? 1 : .5 }}><${Bild} p=${p} s=${52} /><span class="text-sm font-bold max-w-full truncate">${p.name}</span>${an && teams && p.id in teams && html`<span class="text-xs font-bold px-2 rounded-full" style=${{ background: TEAMFARBEN[teams[p.id]], color: DUNKEL }}>Team ${teams[p.id] + 1}</span>`}</button>`; })}
          <button onClick=${() => setNeu(true)} class="druck flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-kante min-h-24 text-sm font-bold"><span class="text-3xl leading-none font-medium">+</span>Profil</button></div>
        <div class="flex flex-wrap gap-2"><${Knopf} klein=${true} leer=${true} icon="Zap" onClick=${() => { const n = gaeste.reduce((m, g) => Math.max(m, g.nr), 0) + 1, g = { id: 'gast' + neueId(), nr: n, name: 'Gast ' + n, avatar: AVATARE[zufall(24)], gast: true }; setGaeste([...gaeste, g]); setAktiv(a => [...a, g.id]); }}>Schnell-Gast<//>
          <${Knopf} klein=${true} leer=${true} icon="Shuffle" disabled=${da.length < 4} onClick=${() => { const m = {}; mischen(da).forEach((p, i) => m[p.id] = i % tz); setTeams(m); }}>Zufällige Teams<//>
          ${da.length >= 6 && html`<select id="teamzahl" aria-label="Anzahl der Teams" value=${tz} onChange=${e => { setTz(+e.target.value); setTeams(null); }} class="min-h-11 rounded-2xl bg-karte border border-kante px-3 text-base">${[2, 3, 4].filter(n => da.length >= n * 2).map(n => html`<option key=${n} value=${n}>${n} Teams</option>`)}</select>`}
          ${teams && html`<${Knopf} klein=${true} leer=${true} icon="X" onClick=${() => setTeams(null)}>Ohne Teams<//>`}</div>
        ${teams && html`<p class="text-matt">${s.teams ? 'Die Punkte werden pro Team gezählt.' : 'In diesem Spiel spielt jeder für sich. Die Teams zählen bei Stirnraten und Tabu-Blitz.'}</p>`}</section>
      ${s.opt && html`<details class="rounded-2xl bg-karte px-4"><summary class="flex items-center justify-between min-h-14 font-medium cursor-pointer">Einstellungen<${Icon} n="ChevronDown" s=${20} /></summary><div class="flex flex-col gap-3 pb-4">${s.opt.filter(x => x.id !== 'anzahl' && (x.id !== 'tipp' || o.modus === 'leer')).map(x => html`<div key=${x.id} class="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-3"><span>${x.label}</span><${Seg} label=${x.label} farbe=${s.farbe} wert=${o[x.id]} setze=${v => setDb(d => ({ ...d, opt: { ...d.opt, [s.id]: { ...d.opt[s.id], [x.id]: v } } }))} w=${x.w} /></div>`)}
        ${s.hinweis && s.hinweis(da.length) && html`<p class="text-matt text-sm">${s.hinweis(da.length)}</p>`}</div></details>`}
      ${MIT_KAT.includes(s.id) && html`<details class="rounded-2xl bg-karte px-4"><summary class="flex items-center justify-between min-h-14 font-medium cursor-pointer"><span>Kategorien <span class="text-matt font-normal">· ${karten} Karten</span></span><${Icon} n="ChevronDown" s=${20} /></summary><div class="grid sm:grid-cols-2 pb-3">${Object.entries(KATEGORIEN).map(([k, n]) => { const zu = k === 'wild' && db.stufe !== 'w'; return html`<label key=${k} class="flex items-center gap-3 min-h-12" style=${{ opacity: zu ? .5 : 1 }}><input type="checkbox" id=${'kat-' + k} class="size-5" style=${{ accentColor: s.farbe[0] }} disabled=${zu} checked=${!zu && db.kats.includes(k)} onChange=${() => setDb(d => ({ ...d, kats: d.kats.includes(k) ? d.kats.filter(x => x !== k) : [...d.kats, k] }))} />${n}${zu ? ' (nur bei Wild)' : ''}</label>`; })}</div></details>`}
    </main><div class="fixed bottom-0 inset-x-0 z-20 bg-nacht/95 p-4"><div class="max-w-2xl mx-auto"><${Knopf} farbe=${s.farbe} icon=${fehlt ? null : 'Play'} disabled=${!!fehlt} onClick=${() => los(da, o)}>${fehlt || 'Spiel starten'}<//></div></div>
    ${neu && html`<${ProfilDialog} p=${{}} zu=${() => setNeu(false)} />`}</div>`;
}

const Konfetti = () => html`<div aria-hidden="true">${Array.from({ length: 36 }, (_, i) => html`<i key=${i} class="konf" style=${{ left: `${(i * 37) % 100}%`, background: ['#ff7eb6', '#ffd23d', '#5fe08f', '#4cc3ff', '#ffffff'][i % 5], animationDuration: `${1.8 + (i % 7) * .3}s`, animationDelay: `${(i % 9) * .09}s` }}></i>`)}</div>`;
function Ergebnis({ e, s, strafe, punkte, nochmal, raus }) {
  return html`<${Seite} class="text-center">${e.sieger.length > 0 && html`<${Konfetti} />`}
    <${Karte} farbe=${s.farbe} class="flex-1">${e.bild && html`<${Bild} p=${e.bild} s=${110} />`}<${Gross}>${e.titel}<//>${e.text && html`<span class="text-lg text-balance">${e.text}</span>`}${e.extra && html`<div class="text-base">${e.extra}</div>`}<//>
    ${e.sieger.length > 0 && html`<section class="flex flex-col gap-2 items-center"><h3 class="font-bold flex items-center gap-2">Einen Sieg ${e.sieger.length > 1 ? 'bekommen' : 'bekommt'}</h3><div class="flex flex-wrap justify-center gap-3">${e.sieger.map(p => html`<span key=${p.id} class="flex flex-col items-center gap-1 text-sm font-bold"><${Bild} p=${p} s=${48} />${p.name}</span>`)}</div></section>`}
    ${strafe && html`<section class="rounded-2xl bg-karte border border-kante p-4"><h3 class="font-bold flex items-center justify-center gap-2 mb-1">Strafe</h3><p class="text-lg text-balance">${strafe}</p>${punkte && html`<p class="text-matt text-sm mt-2">Strafpunkte heute: ${punkte}</p>`}</section>`}
    <div class="grid grid-cols-2 gap-3"><${Knopf} leer=${true} onClick=${raus}>Beenden<//><${Knopf} farbe=${s.farbe} icon="RotateCw" onClick=${nochmal}>Nochmal<//></div><//>`;
}

function Spiel({ s, players, opt, teams, raus }) {
  const { db, setDb, straf, setStraf } = useApp();
  const [runde, setRunde] = useState(1), [erg, setErg] = useState(null), [frage, setFrage] = useState(false);
  const mem = useRef({}), fertig = useRef(false);
  useEffect(() => { scrollTo(0, 0); }, [runde, erg]);
  useEffect(() => { let w; const an = () => { try { navigator.wakeLock && navigator.wakeLock.request('screen').then(x => w = x).catch(() => {}); } catch {} }; an(); return () => { try { w && w.release(); } catch {} }; }, []);
  const nochmal = () => { fertig.current = false; setErg(null); setRunde(r => r + 1); };
  const ende = e => {
    if (fertig.current) return; fertig.current = true;
    const ids = e.sieger.map(p => p.id); setDb(d => ({ ...d, profile: d.profile.map(p => ids.includes(p.id) ? { ...p, siege: p.siege + 1 } : p) }));
    if (e.sieger.length) setTimeout(() => Ton.sieg(), 900);
    let strafe = null, punkte = null, st = straf;
    if (db.strafen && e.verlierer.length) {
      const wer = namen(e.verlierer), mehr = e.verlierer.length > 1;
      if (Math.random() < .5) { const n = 1 + zufall(3); st = { ...straf }; e.verlierer.forEach(p => st[p.id] = (st[p.id] || 0) + n); setStraf(st); strafe = `${wer}: ${mehr ? 'je ' : ''}${n} ${n > 1 ? 'Strafpunkte' : 'Strafpunkt'}`; }
      else { const l = STRAFEN[db.stufe].split('\n'); strafe = `${wer}: ${mehr ? 'Jeder ' : ''}${l[zufall(l.length)]}`; }
      punkte = players.filter(p => st[p.id]).map(p => `${p.name}: ${st[p.id]}`).join(' · ');
    }
    setErg({ e, strafe, punkte });
  };
  return html`<div class="min-h-dvh flex flex-col"><header class="flex items-center gap-3 p-4 pb-2"><button aria-label="Spiel verlassen" onClick=${() => setFrage(true)} class="grid place-items-center size-11 rounded-full bg-karte"><${Icon} n="X" /></button><b class="flex-1 truncate">${s.name}</b><span class="text-matt">Runde ${runde}</span><${TonKnopf} /></header>
    <main class="flex flex-1 flex-col p-5 pt-3">${erg ? html`<${Ergebnis} ...${erg} s=${s} raus=${raus} nochmal=${nochmal} />` : html`<${s.C} key=${runde} players=${players} opt=${opt} teams=${s.teams ? teams : null} farbe=${s.farbe} mem=${mem} ende=${ende} nochmal=${nochmal} />`}</main>
    ${frage && html`<${Dialog} titel="Spiel verlassen?" zu=${() => setFrage(false)}><p class="text-lg">Die laufende Runde geht verloren. Eure Siege bleiben gespeichert.</p><${Knopf} onClick=${raus}>Verlassen<//><${Knopf} leer=${true} onClick=${() => setFrage(false)}>Weiterspielen<//><//>`}</div>`;
}
function TonKnopf() {
  const { db, setDb } = useApp();
  return html`<button aria-label=${db.stumm ? 'Ton einschalten' : 'Ton ausschalten'} aria-pressed=${db.stumm} onClick=${() => { if (!db.stumm) still(); setDb(d => ({ ...d, stumm: !d.stumm })); }} class="grid place-items-center size-11 rounded-full bg-karte"><${Icon} n=${db.stumm ? 'VolumeX' : 'Volume2'} s=${22} /></button>`;
}

const TABS = [['spiele', 'Spiele', 'Dices'], ['spieler', 'Spieler', 'Users'], ['beste', 'Bestenliste', 'Trophy'], ['karten', 'Karten', 'SquarePen']];
function App() {
  const [db, setDb] = useState(laden), [tab, setTab] = useState('spiele'), [s, setS] = useState(null), [lauf, setLauf] = useState(null), [gaeste, setGaeste] = useState([]), [teams, setTeams] = useState(null), [straf, setStraf] = useState({}), [info, setInfo] = useState(null);
  const ref = useRef(db); ref.current = db; Ton.stumm = db.stumm;
  const weg = useRef(db.weg);
  const melde = t => { setInfo(t); clearTimeout(melde.t); melde.t = setTimeout(() => setInfo(null), 3500); };
  const erst = useRef(true);
  useEffect(() => { if (erst.current) { erst.current = false; return; } if (!sichern({ ...db, weg: weg.current })) melde('Speichern geht hier nicht. Vielleicht ist der Speicher voll.'); }, [db]);
  useEffect(() => { scrollTo(0, 0); }, [tab, s, lauf]);
  // Jedes Spiel färbt die ganze App
  useEffect(() => { const st = document.documentElement.style, g = s ? s.grund : '#4b1263'; st.setProperty('--ton', s ? s.ton : '#ff7eb6'); st.setProperty('--grund', g); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = g; }, [s]);
  // Zieht eine Karte, die noch nicht dran war
  const ziehen = (sp, x) => {
    const alle = stapel(sp, ref.current, x), schon = new Set(weg.current[sp] || []);
    let frei = alle.filter(k => !schon.has(k.t[0]));
    if (!frei.length) { const letzte = (weg.current[sp] || []).slice(-1)[0]; alle.forEach(k => schon.delete(k.t[0])); frei = alle.length > 1 ? alle.filter(k => k.t[0] !== letzte) : alle; }
    const k = frei[zufall(frei.length)]; schon.add(k.t[0]); weg.current = { ...weg.current, [sp]: [...schon] };
    sichern({ ...ref.current, weg: weg.current }); return k;
  };
  const ctx = { db, setDb, ziehen, melde, straf, setStraf };
  return html`<${Ctx.Provider} value=${ctx}><div class="max-w-2xl mx-auto font-sans text-hell">
    ${lauf ? html`<${Spiel} s=${s} ...${lauf} teams=${teams} raus=${() => { still(); setLauf(null); }} />`
      : s ? html`<${Vorbereitung} s=${s} gaeste=${gaeste} setGaeste=${setGaeste} teams=${teams} setTeams=${setTeams} zurueck=${() => setS(null)} los=${(players, opt) => { Ton.richtig(); setLauf({ players: mischen(players), opt }); }} />`
      : html`<div class="p-5 pb-28"><header class="flex items-center gap-2 mb-3"><h1 class="flex-1 font-bold text-3xl">Rambazamba</h1><claude-share></claude-share><${TonKnopf} /></header>
        ${tab === 'spiele' ? html`<${Start} waehle=${setS} />` : tab === 'spieler' ? html`<${Spieler} />` : tab === 'beste' ? html`<${Beste} />` : html`<${Eigene} />`}</div>
        <nav aria-label="Bereiche" class="fixed bottom-0 inset-x-0 z-20 bg-karte px-2"><div class="max-w-2xl mx-auto grid grid-cols-4">${TABS.map(([k, n]) => html`<button key=${k} aria-current=${tab === k ? 'page' : null} onClick=${() => { Ton.tipp(); setTab(k); }} class="my-2 min-h-11 rounded-full text-sm font-bold" style=${tab === k ? { background: AKZENT[0], color: DUNKEL } : {}}>${n}</button>`)}</div></nav>`}
    ${info && html`<div role="status" class="rein fixed bottom-24 inset-x-4 z-50 mx-auto max-w-sm rounded-2xl bg-hell text-[#17120f] font-bold text-center p-4">${info}</div>`}
  </div><//>`;
}
ReactDOM.createRoot(document.getElementById('app')).render(html`<${App} />`);
