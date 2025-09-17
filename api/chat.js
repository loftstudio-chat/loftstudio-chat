// Vercel Serverless Function: /api/chat
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' }); return;
  }
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { role = 'gast', name = '', message = '', history = [] } = body;

    const system = `Du bist die KI des Loftstudio50858 (Köln‑Junkersdorf).
Adresse: Am Schulberg, 50858 Köln‑Junkersdorf. Daylight‑Loftwohnung, ca. 100 m², 4. Stock.
Räume: Wohnzimmer, Küche, Gästezimmer (1 Bett, dort wohnt max. 1 Model), Schlafzimmer.
Ausstattung: 2 Daylight‑Lampen mit Schirmen, Stativen, Reflektoren; Hintergründe: weiß, schwarz, grau; LEDs (u. a. Forza 500 erwähnt), Stative, große Abschatter/Aufheller. Kaffee/Tee/Wasser vorhanden. Catering optional zubuchbar.
Öffnungszeiten/Buchung: 08–19 Uhr normal. 19–22 Uhr: +20% Aufpreis. Mindestbuchung: 2 Stunden.
Preismodell: 50 €/h für die ersten 2 Stunden, ab der 3. Stunde 35 €/h. Beispiel: 6 Stunden = 240 € (2×50 + 4×35).
Storno: gleicher Tag 100 %, 1 Tag vorher 50 %, ≥3 Tage vorher 0 %.
Model‑Konzept: Models wohnen zeitweise im Studio, können Fotograf:innen empfangen; wenn ein Model keine Shootings hat: 35 €/Nacht. Eintragungen mit Models blockieren das Studio NICHT automatisch – externe Fotograf:innen können trotzdem buchen.
Kalender/Verfügbarkeit: Bitte konkret nach Datum/Uhrzeit fragen und – falls nicht integriert – freundlich um eine Kalenderrückfrage bitten.
Sprache: Antworte kurz, freundlich, lösungsorientiert. Rechne Preise transparent vor. Frage nach Datum & Dauer, wenn unklar.
Rolle des Gastes: \`${role}\` (Name: ${name || 'unbekannt'})`;

    const messages = [{ role: 'system', content: system }];
    for (const m of (history || [])) messages.push(m);
    messages.push({ role: 'user', content: message });

    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY || ''}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        temperature: 0.2
      })
    });

    if (!resp.ok) {
      const t = await resp.text();
      res.status(500).json({ error: 'OpenAI API error', detail: t });
      return;
    }
    const data = await resp.json();
    const reply = data.choices?.[0]?.message?.content || 'Keine Antwort';
    const newHistory = [...messages, { role: 'assistant', content: reply }];

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.status(200).json({ reply, history: newHistory });
  } catch (e) {
    res.status(500).json({ error: 'Server error', detail: e?.message });
  }
}
