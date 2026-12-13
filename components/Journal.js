'use client';
import { useState } from 'react';
import { FontAwesomeIcon as I } from '@fortawesome/react-fontawesome';
import { faPlus, faRotateLeft, faCheck } from '@fortawesome/free-solid-svg-icons';
import { db, tl, kurus, HESAPLAR } from '../lib/supabase';

const bos = () => ({ hesap: '', borc: '', alacak: '' });
const bugun = () => new Date().toLocaleDateString('sv-SE');

const SABLON = {
  'Kira ödemesi': ['770', '102'], 'Peşin mal satışı (KDV hariç)': ['100', '600'], 'Bankaya nakit yatırma': ['102', '100'],
  'Maaş tahakkuku': ['770', '335'], 'Maaş ödemesi': ['335', '102'], 'Sermaye girişi': ['102', '500'], 'Demirbaş alımı (KDV hariç)': ['255', '102'],
};

export default function Journal({ entries, folder, reload }) {
  const [tarih, setTarih] = useState(bugun);
  const [aciklama, setAciklama] = useState('');
  const [rows, setRows] = useState([bos(), bos()]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const top = k => rows.reduce((t, r) => t + kurus(r[k]), 0);
  const fark = top('borc') - top('alacak');
  const lines = rows.map(r => ({ hesap: r.hesap, borc: kurus(r.borc), alacak: kurus(r.alacak) })).filter(r => r.borc || r.alacak);
  const ok = aciklama.trim() && !fark && lines.length > 1 && lines.every(l => l.hesap && l.borc >= 0 && l.alacak >= 0 && !(l.borc && l.alacak));
  const set = (i, k, v) => setRows(rows.map((r, j) => j === i ? { ...r, [k]: v } : r));

  async function save(kayit) {
    setBusy(true);
    const { error } = await db.from('entries').insert(kayit);
    setErr(error?.message || ''); setBusy(false);
    if (!error) await reload();
    return !error;
  }
  async function submit() {
    if (await save({ tarih, aciklama, lines, folder_id: folder || null })) { setRows([bos(), bos()]); setAciklama(''); }
  }

  return (<>
    <section className="sheet space-y-3 p-4">
      <div className="grid gap-3 sm:grid-cols-[11rem_1fr]">
        <input aria-label="Tarih" type="date" className="inp" value={tarih} onChange={e => setTarih(e.target.value)} />
        <input className="inp" placeholder="Fiş açıklaması" value={aciklama} onChange={e => setAciklama(e.target.value)} />
      </div>
      <select aria-label="Hazır fiş şablonu" className="inp" value="" onChange={e => { const [b, a] = SABLON[e.target.value]; setAciklama(e.target.value); setRows([{ ...bos(), hesap: b }, { ...bos(), hesap: a }]); }}>
        <option value="" disabled>Hazır şablondan doldur</option>
        {Object.keys(SABLON).map(k => <option key={k}>{k}</option>)}
      </select>
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_9rem_9rem]">
          <select aria-label="Hesap" className="inp col-span-2 sm:col-span-1" value={r.hesap} onChange={e => set(i, 'hesap', e.target.value)}>
            <option value="">Hesap seçin</option>
            {Object.entries(HESAPLAR).map(([k, v]) => <option key={k} value={k}>{k} {v}</option>)}
          </select>
          <input className="inp text-right" inputMode="decimal" placeholder="Borç" value={r.borc} onChange={e => set(i, 'borc', e.target.value)} />
          <input className="inp text-right" inputMode="decimal" placeholder="Alacak" value={r.alacak} onChange={e => set(i, 'alacak', e.target.value)} />
        </div>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button className="underline" onClick={() => setRows([...rows, bos()])}><I icon={faPlus} /> Satır ekle</button>
        <span className={fark ? 'text-alacak' : 'text-borc'}>{fark ? `Fark: ${tl(Math.abs(fark))} TL` : 'Borç ve alacak eşit'}</span>
        <button className="btn" disabled={!ok || busy} onClick={submit}><I icon={faCheck} />Fişi kaydet</button>
      </div>
      {err && <p role="alert" className="text-alacak">{err}</p>}
    </section>
    <div className="sheet">
      <table className="tbl">
        <thead><tr><th>Fiş ve hesap</th><th className="num">Borç</th><th className="num">Alacak</th></tr></thead>
        {entries.map(e => (
          <tbody key={e.id}>
            <tr className="bg-paper"><td colSpan={3} className="font-semibold">No {e.no}, {new Date(e.tarih).toLocaleDateString('tr-TR')}: {e.aciklama}
              <button disabled={busy} className="ml-3 font-normal underline" onClick={() => save({ tarih: bugun(), folder_id: e.folder_id, aciklama: `Ters kayıt (No ${e.no})`, lines: e.lines.map(l => ({ hesap: l.hesap, borc: l.alacak, alacak: l.borc })) })}><I icon={faRotateLeft} /> Ters kayıt</button></td></tr>
            {e.lines.map((l, i) => <tr key={i}><td className={l.alacak ? 'pl-10' : ''}>{l.hesap} {HESAPLAR[l.hesap]}</td><td className="num">{l.borc ? tl(l.borc) : ''}</td><td className="num">{l.alacak ? tl(l.alacak) : ''}</td></tr>)}
          </tbody>
        ))}
      </table>
      {!entries.length && <p className="p-4">Henüz fiş yok. Yukarıdan ilk kaydınızı girin.</p>}
    </div>
  </>);
}
