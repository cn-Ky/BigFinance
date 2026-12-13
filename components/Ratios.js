import { bakiye } from '../lib/supabase';
export default function Ratios({ entries }) {
  const b = (...s) => bakiye(entries, h => s.includes(h[0]));
  const donen = b('1'), kisa = -b('3'), borc = -b('3', '4'), kar = -b('6', '7'), oz = -b('5') + kar;
  const stok = bakiye(entries, h => h === '153');
  const satis = -bakiye(entries, h => ['600', '601', '610'].includes(h));
  const oran = [
    ['Cari oran', donen, kisa, 'Dönen varlıklar / kısa vadeli borçlar'],
    ['Asit test oranı', donen - stok, kisa, 'Stoklar hariç borç ödeme gücü'],
    ['Borç / özkaynak', borc, oz, 'Borçlanmanın sermayeye oranı'],
    ['Net kâr marjı (%)', kar * 100, satis, 'Net satışlardan kalan kâr'],
    ['Aktif kârlılığı (%)', kar * 100, b('1', '2'), 'Kârın toplam varlığa oranı'],
  ];
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{oran.map(([ad, pay, payda, not]) =>
    <section key={ad} className="sheet p-5"><h3 className="font-semibold">{ad}</h3><p className="my-2 text-4xl font-extrabold text-cobalt">{payda > 0 ? (pay / payda).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) : '-'}</p><p className="text-sm">{payda > 0 ? not : 'Hesaplamak için yeterli kayıt yok.'}</p></section>)}</div>;
}
