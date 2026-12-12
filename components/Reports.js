'use client';
import { FontAwesomeIcon as I } from '@fortawesome/react-fontawesome';
import { faFileCsv } from '@fortawesome/free-solid-svg-icons';
import { tl, HESAPLAR } from '../lib/supabase';

function grupla(entries) {
  const m = {};
  for (const e of entries) for (const l of e.lines) (m[l.hesap] ||= []).push({ ...l, e });
  return Object.entries(m).sort(([a], [b]) => a.localeCompare(b));
}
const sum = (a, k) => a.reduce((t, x) => t + x[k], 0);

export function Ledger({ entries }) {
  if (!entries.length) return <p>Yevmiye kaydı girildiğinde hesaplar burada oluşur.</p>;
  return <div className="grid gap-5 xl:grid-cols-2">{grupla(entries).map(([h, s]) => {
    const fark = sum(s, 'borc') - sum(s, 'alacak');
    return (
      <section key={h} className="sheet">
        <h3 className="p-2 font-semibold">{h} {HESAPLAR[h]}: {tl(Math.abs(fark))} {fark > 0 ? 'borç bakiyesi' : fark < 0 ? 'alacak bakiyesi' : ''}</h3>
        <table className="tbl !min-w-[360px]">
          <thead><tr><th>Fiş</th><th className="num">Borç</th><th className="num">Alacak</th></tr></thead>
          <tbody>
            {s.map((x, i) => <tr key={i}><td>No {x.e.no}, {x.e.aciklama}</td><td className="num">{x.borc ? tl(x.borc) : ''}</td><td className="num">{x.alacak ? tl(x.alacak) : ''}</td></tr>)}
            <tr className="total"><td>Toplam</td><td className="num">{tl(sum(s, 'borc'))}</td><td className="num">{tl(sum(s, 'alacak'))}</td></tr>
          </tbody>
        </table>
      </section>);
  })}</div>;
}

export function Trial({ entries }) {
  const rows = grupla(entries).map(([h, s]) => {
    const borc = sum(s, 'borc'), alacak = sum(s, 'alacak');
    return { ad: `${h} ${HESAPLAR[h]}`, borc, alacak, bb: Math.max(borc - alacak, 0), ab: Math.max(alacak - borc, 0) };
  });
  const K = ['borc', 'alacak', 'bb', 'ab'];
  function csv() {
    const data = [['Hesap','Borç','Alacak','Borç bakiyesi','Alacak bakiyesi'], ...rows.map(r => [r.ad, ...K.map(k => (r[k] / 100).toFixed(2).replace('.', ','))])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + data.map(d => d.join(';')).join('\n')], { type: 'text/csv' }));
    a.download = 'mizan.csv'; a.click(); URL.revokeObjectURL(a.href);
  }
  return (<>
    <button className="btn" onClick={csv} disabled={!rows.length}><I icon={faFileCsv} />Excel için indir (CSV)</button>
    <div className="sheet"><table className="tbl">
      <thead><tr><th>Hesap</th>{['Borç','Alacak','Borç bakiyesi','Alacak bakiyesi'].map(t => <th key={t} className="num">{t}</th>)}</tr></thead>
      <tbody>
        {rows.map(r => <tr key={r.ad}><td>{r.ad}</td>{K.map(k => <td key={k} className="num">{tl(r[k])}</td>)}</tr>)}
        <tr className="total"><td>Genel toplam</td>{K.map(k => <td key={k} className="num">{tl(sum(rows, k))}</td>)}</tr>
      </tbody>
    </table></div>
  </>);
}
