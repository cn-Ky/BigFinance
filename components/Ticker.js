'use client';
import { useEffect, useState } from 'react';
import { FontAwesomeIcon as I } from '@fortawesome/react-fontawesome';
import { faDollarSign, faEuroSign, faSterlingSign } from '@fortawesome/free-solid-svg-icons';
export default function Ticker() {
  const [kur, setKur] = useState(null);
  useEffect(() => {
    const cek = () => fetch('/api/kur').then(r => r.json()).then(j => setKur(j.kur || null)).catch(() => setKur(null));
    cek(); const t = setInterval(cek, 60000); return () => clearInterval(t);
  }, []);
  return <div className="flex flex-wrap items-center gap-2 text-sm print:hidden">
    {[['USD', faDollarSign], ['EUR', faEuroSign], ['GBP', faSterlingSign]].map(([c, ic]) => <span key={c} className="rounded-full bg-ink px-3 py-1 text-white"><I icon={ic} className="text-tab" /> {kur ? kur[c].toLocaleString('tr-TR', { maximumFractionDigits: 4 }) : '-'} TL</span>)}
    <span className="ml-auto">{new Date().toLocaleDateString('tr-TR', { dateStyle: 'full' })}</span>
  </div>;
}
