'use client';
import { useEffect, useState } from 'react';
import { FontAwesomeIcon as I } from '@fortawesome/react-fontawesome';
import { faPlus, faTrash } from '@fortawesome/free-solid-svg-icons';
import { db, bugun } from '../lib/supabase';
export default function Agenda() {
  const [list, setList] = useState([]);
  const [baslik, setBaslik] = useState(''), [tarih, setTarih] = useState(bugun), [err, setErr] = useState('');
  async function load() {
    const { data, error } = await db.from('gorevler').select('*').order('tamam').order('tarih');
    setList(data || []); setErr(error?.message || '');
  }
  useEffect(() => { load(); }, []);
  async function run(q) { const { error } = await q; if (error) setErr(error.message); else await load(); return !error; }
  return <>
    <form className="flex flex-col gap-2 sm:flex-row print:hidden" onSubmit={async e => { e.preventDefault(); if (baslik.trim() && await run(db.from('gorevler').insert({ baslik, tarih }))) setBaslik(''); }}>
      <input className="inp" placeholder="Görev (ör. KDV beyannamesi)" value={baslik} onChange={e => setBaslik(e.target.value)} />
      <input type="date" aria-label="Son tarih" className="inp sm:!w-44" value={tarih} onChange={e => setTarih(e.target.value)} />
      <button className="btn shrink-0"><I icon={faPlus} />Görev ekle</button>
    </form>
    {err && <p role="alert" className="text-alacak">{err}</p>}
    <ul className="sheet divide-y divide-rule">
      {list.map(g => <li key={g.id} className="flex items-center gap-3 p-4">
        <input type="checkbox" aria-label={g.baslik} checked={g.tamam} onChange={() => run(db.from('gorevler').update({ tamam: !g.tamam }).eq('id', g.id))} />
        <span className={`flex-1 ${g.tamam ? 'line-through opacity-50' : ''}`}>{g.baslik}</span>
        <span className={!g.tamam && g.tarih < bugun() ? 'text-alacak' : ''}>{new Date(g.tarih).toLocaleDateString('tr-TR')}</span>
        <button aria-label="Sil" onClick={() => run(db.from('gorevler').delete().eq('id', g.id))}><I icon={faTrash} /></button>
      </li>)}
      {!list.length && <li className="p-4">Henüz görev yok.</li>}
    </ul>
  </>;
}
