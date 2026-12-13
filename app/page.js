'use client';
import { useCallback, useEffect, useState } from 'react';
import { FontAwesomeIcon as I } from '@fortawesome/react-fontawesome';
import { faGauge, faBook, faBookOpen, faScaleBalanced, faChartPie, faFileInvoice, faFolderTree, faRightLeft, faRightFromBracket, faBars } from '@fortawesome/free-solid-svg-icons';
import { db, ayarli } from '../lib/supabase';
import Journal from '../components/Journal';
import { Ledger, Trial } from '../components/Reports';
import Folders from '../components/Folders';
import Tools from '../components/Tools';
import Overview from '../components/Overview';
import Cari from '../components/Cari';
import Statements from '../components/Statements';
import Ratios from '../components/Ratios';
import Accounts from '../components/Accounts';
import Calculators from '../components/Calculators';
import Agenda from '../components/Agenda';
import Ticker from '../components/Ticker';
import Footer from '../components/Footer';
import { faCalendarCheck, faChartLine, faListOl, faCalculator, faPrint } from '@fortawesome/free-solid-svg-icons';
import Depreciation from '../components/Depreciation';

const MENU = [['ozet','Genel bakış',faGauge],['cari','Cari ve fatura',faFileInvoice],['yevmiye','Yevmiye defteri',faBook],['buyuk','Büyük defter',faBookOpen],['mizan','Mizan',faScaleBalanced],['tablo','Mali tablolar',faChartPie],['ajanda','Ajanda',faCalendarCheck],['analiz','Finansal analiz',faChartLine],['plan','Hesap planı',faListOl],['hesap','Hesaplayıcılar',faCalculator],['klasor','Klasörler',faFolderTree],['arac','Döviz ve kredi',faRightLeft]];
const BOS = { entries: [], folders: [], cariler: [], faturalar: [] };

export default function Page() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('ozet');
  const [menu, setMenu] = useState(false);
  const [data, setData] = useState(BOS);
  const [f, setF] = useState({ folder: '', bas: '', son: '', ara: '' });
  const [msg, setMsg] = useState('');
  useEffect(() => {
    const { data: a } = db.auth.onAuthStateChange((_, s) => setUser(s?.user ?? null));
    return () => a.subscription.unsubscribe();
  }, []);
  const load = useCallback(async () => {
    const r = await Promise.all([
      db.from('entries').select('*').order('tarih').order('no'),
      db.from('folders').select('*').order('ad'),
      db.from('cariler').select('*').order('unvan'),
      db.from('faturalar').select('*').order('vade'),
    ]);
    setMsg(r.find(x => x.error)?.error.message || '');
    setData(Object.fromEntries(Object.keys(BOS).map((k, i) => [k, r[i].data || []])));
  }, []);
  useEffect(() => { if (user) load(); else { setData(BOS); setF({ folder: '', bas: '', son: '', ara: '' }); } }, [user?.id, load]);

  async function auth(e) {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget));
    const { error } = await db.auth.signInWithPassword(v);
    setMsg(error?.message || '');
  }
  if (!user) return (
    <main className="grid min-h-screen bg-ink lg:grid-cols-2">
      <div className="flex flex-col justify-center p-8 text-white lg:p-16">
        <h1 className="text-6xl font-extrabold text-tab lg:text-8xl">BigFinance</h1>
        <p className="mt-4 max-w-md text-xl">Fişten bilançoya, muhasebenin tamamı tek çalışma masasında.</p>
      </div>
      <form onSubmit={auth} className="flex flex-col justify-center gap-4 bg-paper p-8 lg:p-24">
        <h2 className="text-2xl font-extrabold">Defterlerinize girin</h2>
        {!ayarli && <p role="alert" className="text-alacak">Supabase ayarları eksik. Ortam değişkenlerini ekleyip yeniden dağıtın.</p>}
        <input className="inp" name="email" type="email" placeholder="E-posta" required />
        <input className="inp" name="password" type="password" placeholder="Parola" minLength={6} required />
        <button className="btn">Giriş yap</button>
        <p role="status" className="text-alacak">{msg}</p>
        <Footer />
      </form>
    </main>
  );
  const inFolder = data.entries.filter(e => (!f.folder || e.folder_id === f.folder) && (!f.son || e.tarih <= f.son));
  const shown = inFolder.filter(e => !f.bas || e.tarih >= f.bas);
  const found = shown.filter(e => `${e.no} ${e.aciklama}`.toLocaleLowerCase('tr').includes(f.ara.toLocaleLowerCase('tr')));
  const set = k => e => setF({ ...f, [k]: e.target.value });
  return (
    <div className="min-h-screen lg:flex">
      <aside className="bg-ink text-white print:hidden lg:w-64 lg:shrink-0">
        <div className="flex items-center justify-between p-5">
          <h1 className="text-2xl font-extrabold text-tab">BigFinance</h1>
          <button className="lg:hidden" aria-label="Menü" aria-expanded={menu} onClick={() => setMenu(!menu)}><I icon={faBars} size="lg" /></button>
        </div>
        <nav className={`${menu ? 'block' : 'hidden'} space-y-1 px-3 pb-4 lg:block`}>
          {MENU.map(([k, ad, ic]) => <button key={k} onClick={() => { setView(k); setMenu(false); }} className={`flex w-full items-center gap-3 rounded-full px-4 py-2 text-left ${view === k ? 'bg-tab font-semibold text-ink' : 'hover:bg-white/10'}`}><I icon={ic} fixedWidth />{ad}</button>)}
          <button onClick={() => db.auth.signOut()} className="flex w-full items-center gap-3 px-4 py-2"><I icon={faRightFromBracket} fixedWidth />Çıkış yap</button>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 space-y-5 p-4 lg:p-8">
        <Ticker />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-3xl font-extrabold">{MENU.find(m => m[0] === view)[1]}</h2>
          <button className="btn print:hidden" onClick={() => window.print()}><I icon={faPrint} />Yazdır / PDF</button>
        </div>
        {['yevmiye','buyuk','mizan','tablo'].includes(view) && (
          <div className="flex flex-wrap items-end gap-2">
            <select aria-label="Klasör" className="inp !w-auto" value={f.folder} onChange={set('folder')}><option value="">Tüm klasörler</option>{data.folders.map(x => <option key={x.id} value={x.id}>{x.ad}</option>)}</select>
            <label className="text-sm">Başlangıç<input type="date" className="inp" value={f.bas} onChange={set('bas')} /></label>
            <label className="text-sm">Bitiş<input type="date" className="inp" value={f.son} onChange={set('son')} /></label>
            {view === 'yevmiye' && <input className="inp sm:!w-64" placeholder="Fiş no veya açıklama ara" value={f.ara} onChange={set('ara')} />}
          </div>
        )}
        {msg && <p role="alert" className="text-alacak">{msg}</p>}
        {view === 'ozet' && <Overview {...data} />}
        {view === 'cari' && <Cari {...data} reload={load} />}
        {view === 'yevmiye' && <Journal entries={found} folder={f.folder} reload={load} />}
        {view === 'buyuk' && <Ledger entries={shown} />}
        {view === 'mizan' && <Trial entries={shown} />}
        {view === 'tablo' && <Statements period={shown} all={inFolder} />}
        {view === 'klasor' && <Folders folders={data.folders} entries={data.entries} reload={load} open={id => { setF({ ...f, folder: id }); setView('yevmiye'); }} />}
        {view === 'ajanda' && <Agenda />}
        {view === 'analiz' && <Ratios entries={data.entries} />}
        {view === 'plan' && <Accounts entries={data.entries} />}
        {view === 'hesap' && <Calculators />}
        {view === 'arac' && <><Tools /><Depreciation /></>}
        <Footer />
      </main>
    </div>
  );
}
