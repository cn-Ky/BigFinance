'use client';
import { useCallback, useEffect, useState } from 'react';
import { FontAwesomeIcon as I } from '@fortawesome/react-fontawesome';
import { faBook, faBookOpen, faScaleBalanced, faFolderTree, faRightLeft, faRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import { db } from '../lib/supabase';
import Journal from '../components/Journal';
import { Ledger, Trial } from '../components/Reports';
import Folders from '../components/Folders';
import Tools from '../components/Tools';

const MENU = [['yevmiye','Yevmiye defteri',faBook],['buyuk','Büyük defter',faBookOpen],['mizan','Mizan',faScaleBalanced],['klasor','Klasörler',faFolderTree],['arac','Kur ve hesaplama',faRightLeft]];

export default function Page() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('yevmiye');
  const [entries, setEntries] = useState([]);
  const [folders, setFolders] = useState([]);
  const [folder, setFolder] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_, s) => setUser(s?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  const load = useCallback(async () => {
    const [e, f] = await Promise.all([
      db.from('entries').select('*').order('tarih').order('no'),
      db.from('folders').select('*').order('ad'),
    ]);
    setMsg(e.error?.message || f.error?.message || '');
    setEntries(e.data || []); setFolders(f.data || []);
  }, []);
  useEffect(() => { if (user) load(); else { setEntries([]); setFolders([]); setFolder(''); } }, [user?.id, load]);

  async function auth(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const up = e.nativeEvent.submitter.value === 'up';
    const { data, error } = await db.auth[up ? 'signUp' : 'signInWithPassword'](f);
    setMsg(error?.message || (up && !data.session ? 'Onay bağlantısı e-postanıza gönderildi.' : ''));
  }

  if (!user) return (
    <main className="grid min-h-screen place-items-center bg-ink p-4">
      <form onSubmit={auth} className="w-full max-w-sm space-y-4 border-t-8 border-tab bg-white p-8">
        <h1 className="text-4xl font-extrabold">BigFinance</h1>
        <p>Defterlerinize giriş yapın.</p>
        <input className="inp" name="email" type="email" placeholder="E-posta" required />
        <input className="inp" name="password" type="password" placeholder="Parola" minLength={6} required />
        <div className="flex gap-2"><button className="btn flex-1" value="in">Giriş yap</button><button className="px-3 underline" value="up">Hesap aç</button></div>
        <p role="status" className="text-sm text-alacak">{msg}</p>
      </form>
    </main>
  );

  const shown = folder ? entries.filter(e => e.folder_id === folder) : entries;
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-ink text-white md:w-60 md:shrink-0">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-2xl font-extrabold">BigFinance</h1>
          <button aria-label="Çıkış yap" onClick={() => db.auth.signOut()}><I icon={faRightFromBracket} /></button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 md:flex-col md:pr-0">
          {MENU.map(([k, ad, ic]) => (
            <button key={k} onClick={() => setView(k)} className={`flex shrink-0 items-center gap-3 rounded-t-lg px-4 py-3 text-left md:rounded-l-lg md:rounded-tr-none ${view === k ? 'bg-paper font-semibold text-ink' : ''}`}>
              <I icon={ic} fixedWidth />{ad}
            </button>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 space-y-5 p-4 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-extrabold">{MENU.find(m => m[0] === view)[1]}</h2>
          {['yevmiye','buyuk','mizan'].includes(view) && (
            <select aria-label="Klasör" className="inp !w-auto" value={folder} onChange={e => setFolder(e.target.value)}>
              <option value="">Tüm klasörler</option>
              {folders.map(f => <option key={f.id} value={f.id}>{f.ad}</option>)}
            </select>
          )}
        </div>
        {msg && <p role="alert" className="text-alacak">{msg}</p>}
        {view === 'yevmiye' && <Journal entries={shown} folder={folder} reload={load} />}
        {view === 'buyuk' && <Ledger entries={shown} />}
        {view === 'mizan' && <Trial entries={shown} />}
        {view === 'klasor' && <Folders folders={folders} entries={entries} reload={load} open={id => { setFolder(id); setView('yevmiye'); }} />}
        {view === 'arac' && <Tools />}
      </main>
    </div>
  );
}
