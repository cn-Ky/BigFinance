import { tl, bakiye, HESAPLAR } from '../lib/supabase';
function Tablo({ title, rows, total, label }) {
  return <section className="sheet"><table className="tbl !min-w-0"><thead><tr><th colSpan={2}>{title}</th></tr></thead><tbody>
    {rows.map(([ad, v]) => <tr key={ad}><td>{ad}</td><td className="num">{tl(v)}</td></tr>)}
    <tr className="total"><td>{label}</td><td className="num">{tl(total)}</td></tr></tbody></table></section>;
}
const satirlar = (es, sinif, yon) => Object.keys(HESAPLAR).filter(h => sinif.includes(h[0])).map(h => [`${h} ${HESAPLAR[h]}`, yon * bakiye(es, x => x === h)]).filter(r => r[1]);
const top = r => r.reduce((t, x) => t + x[1], 0);
export default function Statements({ period, all }) {
  const gelir = satirlar(period, ['6','7'], -1), aktif = satirlar(all, ['1','2'], 1), pasif = satirlar(all, ['3','4','5'], -1);
  pasif.push(['Dönem kâr veya zararı (birikimli)', -bakiye(all, h => h[0] === '6' || h[0] === '7')]);
  const hes = -bakiye(period, h => h === '391'), ind = bakiye(period, h => h === '191');
  return <div className="grid items-start gap-5 xl:grid-cols-2">
    <Tablo title="Gelir tablosu" rows={gelir} total={top(gelir)} label="Net kâr veya zarar" />
    <Tablo title="KDV özeti (tahmini)" rows={[['Hesaplanan KDV', hes], ['İndirilecek KDV', ind]]} total={hes - ind} label="Ödenecek (eksi ise devreden)" />
    <Tablo title="Bilanço: varlıklar" rows={aktif} total={top(aktif)} label="Aktif toplamı" />
    <Tablo title="Bilanço: kaynaklar" rows={pasif} total={top(pasif)} label="Pasif toplamı" />
  </div>;
}
