import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import {
  ART_NAMEN,
  STATUS_TEXT,
  datumDe,
  heuteIso,
  naechstePruefung,
  pruefStatus,
  type Anschlagmittel,
} from './pruefbuch';
import { formatT } from './tragfaehigkeit';

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function pruefbuchHtml(liste: Anschlagmittel[], firma = ''): string {
  const bloecke = liste
    .map((m) => {
      const zeilen = [...m.pruefungen]
        .sort((a, b) => b.datum.localeCompare(a.datum))
        .map(
          (p) => `<tr><td>${datumDe(p.datum)}</td><td>${esc(p.pruefer)}</td>
            <td>${p.ergebnis === 'io' ? 'in Ordnung' : '<b>nicht in Ordnung</b>'}</td><td>${esc(p.bemerkung)}</td></tr>`,
        )
        .join('');
      return `<section>
        <h2>${esc(m.bezeichnung)} <small>(${esc(m.identNr)})</small></h2>
        <p>${ART_NAMEN[m.art]} · Tragfähigkeit ${formatT(m.tragfaehigkeit)} t${m.hersteller ? ' · Hersteller: ' + esc(m.hersteller) : ''}<br>
        In Betrieb seit ${datumDe(m.inBetriebSeit)} · Prüffrist ${m.prueffristMonate} Monate ·
        Nächste Prüfung: <b>${datumDe(naechstePruefung(m))}</b> · Status: <b>${STATUS_TEXT[pruefStatus(m)]}</b></p>
        <table><thead><tr><th>Datum</th><th>Prüfer (befähigte Person)</th><th>Ergebnis</th><th>Bemerkung</th></tr></thead>
        <tbody>${zeilen || '<tr><td colspan="4">Noch keine Prüfung eingetragen</td></tr>'}</tbody></table>
      </section>`;
    })
    .join('');

  return `<!doctype html><html><head><meta charset="utf-8"><style>
    body{font-family:-apple-system,Helvetica,Arial,sans-serif;font-size:11pt;color:#111;margin:24px}
    h1{font-size:18pt;margin:0 0 4px} h2{font-size:13pt;margin:18px 0 4px}
    small{font-weight:normal;color:#555} table{width:100%;border-collapse:collapse;margin-top:6px}
    th,td{border:1px solid #999;padding:4px 6px;text-align:left;vertical-align:top} th{background:#eee}
    section{page-break-inside:avoid} .fuss{margin-top:24px;font-size:9pt;color:#555}
  </style></head><body>
    <h1>Prüfnachweis Anschlagmittel</h1>
    <div>${firma ? esc(firma) + ' · ' : ''}Stand: ${datumDe(heuteIso())} · ${liste.length} Anschlagmittel</div>
    ${bloecke}
    <p class="fuss">Aufzeichnung der Prüfergebnisse gemäß § 14 Abs. 7 BetrSichV. Die Prüfung selbst ist durch eine befähigte Person durchzuführen.</p>
  </body></html>`;
}

export async function teilePruefbuchPdf(liste: Anschlagmittel[]): Promise<void> {
  const html = pruefbuchHtml(liste);
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return;
  }
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Prüfnachweis teilen' });
  } else {
    await Print.printAsync({ uri });
  }
}
