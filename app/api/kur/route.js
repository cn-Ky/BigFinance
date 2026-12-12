export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const r = await fetch('https://api.coinbase.com/v2/exchange-rates?currency=TRY', { next: { revalidate: 60 } });
    if (!r.ok) throw new Error();
    const { data } = await r.json();
    const kur = { TRY: 1 };
    for (const c of ['USD','EUR','GBP','CHF','JPY','SAR']) kur[c] = 1 / Number(data.rates[c]);
    return Response.json({ kur, zaman: new Date().toISOString() });
  } catch {
    return Response.json({ hata: 'Kur servisine ulaşılamadı' }, { status: 502 });
  }
}
