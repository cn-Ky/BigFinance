import { createClient } from '@supabase/supabase-js';
export const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
export const tl = k => (k / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2 });
export const kurus = v => Math.round(Number(String(v).replace(',', '.') || 0) * 100);
export const HESAPLAR = { '100':'Kasa','102':'Bankalar','120':'Alıcılar','153':'Ticari Mallar','191':'İndirilecek KDV','255':'Demirbaşlar','320':'Satıcılar','335':'Personele Borçlar','360':'Ödenecek Vergi ve Fonlar','391':'Hesaplanan KDV','500':'Sermaye','600':'Yurt İçi Satışlar','621':'Satılan Ticari Mal Maliyeti','770':'Genel Yönetim Giderleri' };
