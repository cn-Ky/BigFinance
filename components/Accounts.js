'use client';
import { useState } from 'react';
import { HESAPLAR, bakiye, tl } from '../lib/supabase';
export default function Accounts({ entries }) {
  const [ara, setAra] = useState('');
  const rows = Object.entries(HESAPLAR).filter(([k, v]) => `${k} ${v}`.toLocaleLowerCase('tr').includes(ara.toLocaleLowerCase('tr')));
  return <>
    <input className="inp print:hidden" placeholder="Hesap kodu veya adı ara" value={ara} onChange={e => setAra(e.target.value)} />
    <div className="sheet"><table className="tbl !min-w-0"><thead><tr><th>Kod</th><th>Hesap adı</th><th className="num">Bakiye</th></tr></thead><tbody>
      {rows.map(([k, v]) => { const n = bakiye(entries, h => h === k); return <tr key={k}><td>{k}</td><td>{v}</td><td className="num">{tl(Math.abs(n))} {n > 0 ? 'B' : n < 0 ? 'A' : ''}</td></tr>; })}
    </tbody></table></div>
  </>;
}
