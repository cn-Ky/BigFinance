'use client';
import { useState } from 'react';
import { FontAwesomeIcon as I } from '@fortawesome/react-fontawesome';
import { faFolder, faFolderPlus } from '@fortawesome/free-solid-svg-icons';
import { db } from '../lib/supabase';

export default function Folders({ folders, entries, reload, open }) {
  const [ad, setAd] = useState('');
  const [ust, setUst] = useState('');
  const [err, setErr] = useState('');
  async function ekle(e) {
    e.preventDefault();
    if (!ad.trim()) return;
    const { error } = await db.from('folders').insert({ ad: ad.trim(), parent_id: ust || null });
    setErr(error?.message || '');
    if (!error) { setAd(''); reload(); }
  }
  const agac = parent => folders.filter(f => f.parent_id === parent).map(f => (
    <li key={f.id}>
      <button className="flex w-full items-center gap-3 border-b border-rule py-3 text-left" onClick={() => open(f.id)}>
        <I icon={faFolder} className="text-tab" /><span className="flex-1">{f.ad}</span>
        <span>{entries.filter(e => e.folder_id === f.id).length} fiş</span>
      </button>
      <ul className="pl-6">{agac(f.id)}</ul>
    </li>
  ));
  return (<>
    <form onSubmit={ekle} className="flex flex-col gap-2 sm:flex-row">
      <input className="inp" placeholder="Klasör adı (ör. müşteri veya dönem)" value={ad} onChange={e => setAd(e.target.value)} />
      <select aria-label="Üst klasör" className="inp sm:!w-56" value={ust} onChange={e => setUst(e.target.value)}>
        <option value="">Ana dizinde</option>
        {folders.map(f => <option key={f.id} value={f.id}>{f.ad}</option>)}
      </select>
      <button className="btn shrink-0"><I icon={faFolderPlus} />Klasör aç</button>
    </form>
    {err && <p role="alert" className="text-alacak">{err}</p>}
    <ul className="sheet px-4">{agac(null)}</ul>
  </>);
}
