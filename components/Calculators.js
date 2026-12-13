'use client';
import { useState } from 'react';
const f = n => Number.isFinite(n) ? n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-';
function Kart({ title, alanlar, hesap }) {
  const [v, setV] = useState(alanlar.map(a => a[1]));
  return <section className="sheet space-y-3 p-5"><h3 className="font-semibold">{title}</h3>
    {alanlar.map(([ad], i) => <label key={ad} className="block text-sm">{ad}<input className="inp" inputMode="decimal" value={v[i]} onChange={e => setV(v.map((x, j) => j === i ? e.target.value : x))} /></label>)}
    <dl>{hesap(...v.map(x => Number(String(x).replace(',', '.')) || 0)).map(([ad, s]) => <div key={ad} className="flex justify-between border-b border-rule py-1"><dt>{ad}</dt><dd className="font-semibold">{f(s)}</dd></div>)}</dl>
  </section>;
}
export default function Calculators() {
  return <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
    <Kart title="KDV tevkifatı" alanlar={[['Matrah', 10000], ['KDV oranı (%)', 20], ['Tevkifat payı (onda)', 5]]} hesap={(m, o, p) => { const k = m * o / 100, t = k * p / 10; return [['KDV', k], ['Tevkif edilen', t], ['Satıcıya ödenecek', m + k - t]]; }} />
    <Kart title="Serbest meslek makbuzu" alanlar={[['Brüt ücret', 10000], ['Stopaj (%)', 20], ['KDV (%)', 20]]} hesap={(b, s, k) => [['Stopaj', b * s / 100], ['KDV', b * k / 100], ['Tahsil edilecek', b - b * s / 100 + b * k / 100]]} />
    <Kart title="Gecikme faizi (basit)" alanlar={[['Anapara', 10000], ['Aylık oran (%)', 3], ['Gecikme (gün)', 45]]} hesap={(a, o, g) => [['Faiz', a * o / 100 * g / 30], ['Toplam', a + a * o / 100 * g / 30]]} />
    <Kart title="Kâr marjı" alanlar={[['Maliyet', 750], ['Satış fiyatı', 1000]]} hesap={(m, s) => [['Kâr', s - m], ['Satış üzerinden (%)', (s - m) / s * 100], ['Maliyet üzerinden (%)', (s - m) / m * 100]]} />
    <Kart title="Başabaş noktası" alanlar={[['Sabit gider', 50000], ['Birim satış fiyatı', 200], ['Birim değişken maliyet', 120]]} hesap={(s, p, d) => [['Gereken adet', p > d ? Math.ceil(s / (p - d)) : NaN], ['Gereken ciro', p > d ? Math.ceil(s / (p - d)) * p : NaN]]} />
  </div>;
}
