import { tl, bakiye, bugun } from '../lib/supabase';
export default function Overview({ entries, faturalar, cariler }) {
  const kart = [['Kasa ve banka', bakiye(entries, h => h === '100' || h === '102')], ['Alıcılardan alacak', bakiye(entries, h => h === '120')], ['Satıcılara borç', -bakiye(entries, h => h === '320')], ['Net kâr veya zarar', -bakiye(entries, h => h[0] === '6' || h[0] === '7')]];
  const aylar = [...new Set(entries.map(e => e.tarih.slice(0, 7)))].slice(-6).map(a => {
    const es = entries.filter(e => e.tarih.startsWith(a));
    return { a, gelir: -bakiye(es, h => ['600','601','642','646'].includes(h)), gider: bakiye(es, h => ['621','656','660','760','770'].includes(h)) };
  });
  const max = Math.max(1, ...aylar.flatMap(x => [x.gelir, x.gider]));
  const acik = faturalar.filter(x => !x.odendi).slice(0, 8);
  return (<>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{kart.map(([ad, v], i) => <div key={ad} className={`rounded-xl p-5 ${i ? 'border border-rule bg-white' : 'bg-cobalt text-white'}`}>{ad}<strong className="block text-2xl">{tl(v)} TL</strong></div>)}</div>
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="sheet p-5"><h3 className="font-semibold">Gelir ve gider, son 6 kayıtlı ay</h3>
        {aylar.map(x => <div key={x.a} className="mt-3 text-sm">{x.a}
          {[['Gelir', x.gelir, 'bg-borc'], ['Gider', x.gider, 'bg-alacak']].map(([ad, v, c]) => <div key={ad} className="flex items-center gap-2"><span className="w-10">{ad}</span><span className="flex-1"><span className={`block h-3 rounded-full ${c}`} style={{ width: `${Math.max(0, v) / max * 100}%` }} /></span><span className="w-28 text-right">{tl(v)}</span></div>)}
        </div>)}
        {!aylar.length && <p>İlk fişinizden sonra grafik oluşur.</p>}
      </section>
      <section className="sheet p-5"><h3 className="font-semibold">Vadesi yaklaşan ve geciken faturalar</h3>
        {acik.map(x => <p key={x.id} className="flex justify-between gap-3 border-b border-rule py-2"><span>{cariler.find(c => c.id === x.cari_id)?.unvan}, {x.tur === 'satis' ? 'tahsilat' : 'ödeme'}<span className={`block text-sm ${x.vade < bugun() ? 'text-alacak' : ''}`}>{x.vade < bugun() ? 'Gecikti: ' : 'Vade: '}{new Date(x.vade).toLocaleDateString('tr-TR')}</span></span><strong>{tl(x.toplam)}</strong></p>)}
        {!acik.length && <p>Açık fatura yok.</p>}
      </section>
    </div>
  </>);
}
