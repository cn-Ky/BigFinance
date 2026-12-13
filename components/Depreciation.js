'use client';
import { useState } from 'react';
import { tl, kurus } from '../lib/supabase';
export default function Depreciation() {
  const [bedel, setBedel] = useState('100000'), [omur, setOmur] = useState('5');
  const n = Math.min(50, Math.max(1, Math.floor(Number(omur) || 1))), b = kurus(bedel) || 0, pay = Math.floor(b / n);
  return <section className="sheet space-y-3 p-5"><h3 className="font-semibold">Normal amortisman planı</h3>
    <div className="grid gap-3 sm:grid-cols-2"><label>Maliyet bedeli<input className="inp" value={bedel} onChange={e => setBedel(e.target.value)} /></label><label>Faydalı ömür (yıl)<input className="inp" value={omur} onChange={e => setOmur(e.target.value)} /></label></div>
    <table className="tbl !min-w-0"><thead><tr><th>Yıl</th><th className="num">Amortisman</th><th className="num">Kalan değer</th></tr></thead><tbody>
      {Array.from({ length: n }, (_, i) => { const a = i === n - 1 ? b - pay * (n - 1) : pay; return <tr key={i}><td>{i + 1}</td><td className="num">{tl(a)}</td><td className="num">{tl(i === n - 1 ? 0 : b - pay * (i + 1))}</td></tr>; })}
    </tbody></table></section>;
}
