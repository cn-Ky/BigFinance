'use client';
import { useState } from 'react';
import { FontAwesomeIcon as I } from '@fortawesome/react-fontawesome';
import { faUserPlus, faFileCirclePlus, faCheck, faBuildingColumns } from '@fortawesome/free-solid-svg-icons';
import { db, tl, kurus, bugun } from '../lib/supabase';

export default function Cari({ cariler, faturalar, reload }) {
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function run(q, form) {
    setBusy(true);
    const { error } = await q;
    setErr(error?.message || ''); setBusy(false);
    if (!error) { form?.reset(); await reload(); }
  }
  const values = e => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget)); };
  return (<>
    <div className="grid gap-5 xl:grid-cols-2">
      <form className="sheet space-y-3 p-5" onSubmit={e => { const v = values(e); run(db.from('cariler').insert(v), e.currentTarget); }}>
        <h3 className="font-semibold">Yeni cari kart</h3>
        <input name="unvan" className="inp" placeholder="Unvan" required />
        <input name="vergi_no" className="inp" placeholder="Vergi veya T.C. kimlik no" />
        <input name="telefon" className="inp" placeholder="Telefon" />
        <button className="btn" disabled={busy}><I icon={faUserPlus} />Cari ekle</button>
      </form>
      <form className="sheet grid gap-3 p-5 sm:grid-cols-2" onSubmit={e => { const { matrah, ...v } = values(e); run(db.from('faturalar').insert({ ...v, matrah: kurus(matrah) }), e.currentTarget); }}>
        <h3 className="font-semibold sm:col-span-2">Yeni fatura (yevmiyeye otomatik işlenir)</h3>
        <select name="cari_id" className="inp" required aria-label="Cari"><option value="">Cari seçin</option>{cariler.map(c => <option key={c.id} value={c.id}>{c.unvan}</option>)}</select>
        <select name="tur" className="inp" aria-label="Fatura türü"><option value="satis">Satış faturası</option><option value="alis">Alış faturası (mal)</option></select>
        <label className="text-sm">Fatura tarihi<input name="tarih" type="date" className="inp" defaultValue={bugun()} required /></label>
        <label className="text-sm">Vade<input name="vade" type="date" className="inp" defaultValue={bugun()} required /></label>
        <input name="matrah" className="inp" inputMode="decimal" placeholder="Matrah (KDV hariç)" required />
        <select name="kdv_oran" className="inp" defaultValue="20" aria-label="KDV oranı">{[20, 10, 1, 0].map(o => <option key={o} value={o}>KDV %{o}</option>)}</select>
        <button className="btn sm:col-span-2" disabled={busy}><I icon={faFileCirclePlus} />Faturayı kaydet</button>
      </form>
    </div>
    {err && <p role="alert" className="text-alacak">{err}</p>}
    <div className="sheet"><table className="tbl">
      <thead><tr><th>Cari ve fatura</th><th>Vade</th><th className="num">Toplam</th><th>Durum</th></tr></thead>
      {cariler.map(c => {
        const fs = faturalar.filter(x => x.cari_id === c.id);
        const net = fs.reduce((t, x) => x.odendi ? t : t + (x.tur === 'satis' ? x.toplam : -x.toplam), 0);
        return <tbody key={c.id}>
          <tr className="bg-paper font-semibold"><td colSpan={2}>{c.unvan} {c.vergi_no}</td><td className="num">{tl(Math.abs(net))}</td><td>{net > 0 ? 'Alacağınız' : net < 0 ? 'Borcunuz' : 'Kapalı'}</td></tr>
          {fs.map(x => <tr key={x.id}><td>{x.tur === 'satis' ? 'Satış' : 'Alış'}, {new Date(x.tarih).toLocaleDateString('tr-TR')}</td><td>{new Date(x.vade).toLocaleDateString('tr-TR')}</td><td className="num">{tl(x.toplam)}</td><td>{x.odendi ? <><I icon={faCheck} /> Kapandı</> : <button disabled={busy} className="underline" onClick={() => run(db.from('faturalar').update({ odendi: true }).eq('id', x.id))}><I icon={faBuildingColumns} /> Bankadan {x.tur === 'satis' ? 'tahsil et' : 'öde'}</button>}</td></tr>)}
        </tbody>;
      })}
    </table></div>
  </>);
}
