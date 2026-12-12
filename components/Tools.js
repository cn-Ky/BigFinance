'use client';
import { useEffect, useState } from 'react';

const num = v => Number(String(v).replace(',', '.')) || 0;
const f = (n, d = 2) => n.toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
const Box = ({ title, children }) => <section className="sheet space-y-3 p-4"><h3 className="font-semibold">{title}</h3>{children}</section>;
const In = ({ label, v, set }) => <label className="block text-sm">{label}<input className="inp" inputMode="decimal" value={v} onChange={e => set(e.target.value)} /></label>;

export default function Tools() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [m, setM] = useState('1000'), [from, setFrom] = useState('USD'), [to, setTo] = useState('TRY');
  const [tutar, setTutar] = useState('1000'), [oran, setOran] = useState('20'), [dahil, setDahil] = useState(false);
  const [ana, setAna] = useState('100000'), [faiz, setFaiz] = useState('3'), [ay, setAy] = useState('12');
  useEffect(() => {
    const cek = () => fetch('/api/kur').then(r => r.json()).then(j => { if (j.hata) setErr(j.hata); else { setD(j); setErr(''); } }).catch(() => setErr('Kurlar alınamadı'));
    cek(); const t = setInterval(cek, 60000); return () => clearInterval(t);
  }, []);
  const matrah = dahil ? num(tutar) / (1 + num(oran) / 100) : num(tutar);
  const kdv = matrah * num(oran) / 100;
  const i = num(faiz) / 100, n = Math.floor(num(ay));
  const taksit = n > 0 ? (i ? num(ana) * i / (1 - (1 + i) ** -n) : num(ana) / n) : 0;
  return (<>
    <div className="grid grid-cols-2 gap-px bg-rule sm:grid-cols-3">
      {d && ['USD','EUR','GBP','CHF','JPY','SAR'].map(c => <div key={c} className="bg-ink p-4 text-white">{c}/TRY<strong className="block text-2xl text-tab">{f(d.kur[c], 4)}</strong></div>)}
    </div>
    <p className="text-sm">{err || (d ? `Gösterge piyasa kuru, son güncelleme ${new Date(d.zaman).toLocaleTimeString('tr-TR')}. Resmî kayıtlarda TCMB kurunu kullanın.` : 'Kurlar yükleniyor')}</p>
    <div className="grid gap-5 lg:grid-cols-3">
      <Box title="Döviz çevirici">
        <In label="Miktar" v={m} set={setM} />
        <div className="flex gap-2">{[[from, setFrom, 'Kaynak'], [to, setTo, 'Hedef']].map(([v, s, l]) => <select aria-label={l} key={l} className="inp" value={v} onChange={e => s(e.target.value)}>{['TRY','USD','EUR','GBP','CHF','JPY','SAR'].map(c => <option key={c}>{c}</option>)}</select>)}</div>
        <p className="text-2xl font-semibold">{d ? `${f(num(m) * d.kur[from] / d.kur[to])} ${to}` : '-'}</p>
      </Box>
      <Box title="KDV hesaplama">
        <In label="Tutar" v={tutar} set={setTutar} /><In label="KDV oranı (%)" v={oran} set={setOran} />
        <label className="flex gap-2"><input type="checkbox" checked={dahil} onChange={e => setDahil(e.target.checked)} />Tutara KDV dahil</label>
        <p>Matrah {f(matrah)}<br />KDV {f(kdv)}<br /><strong>Toplam {f(matrah + kdv)}</strong></p>
      </Box>
      <Box title="Kredi taksiti">
        <In label="Anapara" v={ana} set={setAna} /><In label="Aylık faiz (%)" v={faiz} set={setFaiz} /><In label="Vade (ay)" v={ay} set={setAy} />
        <p>Aylık taksit <strong>{f(taksit)}</strong><br />Toplam ödeme {f(taksit * n)}<br />Vergi ve masraflar hariçtir.</p>
      </Box>
    </div>
  </>);
}
