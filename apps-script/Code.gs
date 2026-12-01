/**
 * Receptor dos resultados do Sistema DISC.
 *
 * Cada teste concluído no site chega aqui e vira um e-mail para a conta
 * dona deste script, com o relatório em PDF anexado e o marcador (pasta)
 * definido em MARCADOR. Instalação: veja apps-script/README.md.
 */

const MARCADOR = 'Testes DISC';      // nome da pasta (marcador) no Gmail
const TIRAR_DA_CAIXA_DE_ENTRADA = false; // true = o e-mail vai só para a pasta
const LIMITE_PDF_MB = 15;

const NOMES = { D: 'Dominância', I: 'Influência', S: 'Estabilidade', C: 'Conformidade' };

function doGet() {
  return json_({ ok: true, servico: 'Sistema DISC', marcador: MARCADOR });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!d.nome || !d.pdf || !d.padrao || !d.notas) return json_({ ok: false, erro: 'dados incompletos' });

    const bytes = Utilities.base64Decode(d.pdf);
    if (bytes.length > LIMITE_PDF_MB * 1024 * 1024) return json_({ ok: false, erro: 'PDF muito grande' });
    const pdf = Utilities.newBlob(bytes, 'application/pdf', limpaNome_(d.arquivo || 'Relatorio-DISC.pdf'));

    const quando = d.data ? new Date(d.data) : new Date();
    const dataTxt = Utilities.formatDate(quando, 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm');
    const assunto = `[DISC] ${texto_(d.nome)} · ${texto_(d.padrao)} ${texto_(d.nomePadrao)} · ${dataTxt}`;

    const eu = Session.getEffectiveUser().getEmail();
    const opcoes = { htmlBody: corpoHtml_(d, dataTxt), attachments: [pdf], name: 'Sistema DISC' };
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || '')) opcoes.replyTo = d.email;

    const msg = GmailApp.createDraft(eu, assunto, corpoTexto_(d, dataTxt), opcoes).send();
    const conversa = msg.getThread();
    conversa.addLabel(GmailApp.getUserLabelByName(MARCADOR) || GmailApp.createLabel(MARCADOR));
    if (TIRAR_DA_CAIXA_DE_ENTRADA) conversa.moveToArchive();

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, erro: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- auxiliares ---------- */

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function texto_(v) {
  return String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').slice(0, 200);
}

function esc_(v) {
  return texto_(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function limpaNome_(n) {
  const s = texto_(n).replace(/[^\w.\-]+/g, '-');
  return /\.pdf$/i.test(s) ? s : s + '.pdf';
}

function nota_(d, f) {
  const n = Number(d.notas && d.notas[f]);
  return isFinite(n) ? n.toFixed(1).replace('.', ',') : '-';
}

function campos_(d, dataTxt) {
  return [
    ['Nome', d.nome], ['E-mail', d.email], ['Cargo / função', d.cargo], ['Área', d.area],
    ['Empresa', d.empresa], ['Nível', d.nivel], ['Experiência', d.experiencia],
    ['Objetivo', d.objetivo], ['Data', dataTxt]
  ].filter((x) => x[1]);
}

function corpoTexto_(d, dataTxt) {
  const linhas = campos_(d, dataTxt).map(([k, v]) => `${k}: ${texto_(v)}`);
  linhas.push('', `Padrão: ${texto_(d.padrao)} · ${texto_(d.nomePadrao)}`);
  ['D', 'I', 'S', 'C'].forEach((f) => linhas.push(`${f} · ${NOMES[f]}: ${nota_(d, f)}`));
  linhas.push('', 'Relatório completo em PDF anexado.');
  return linhas.join('\n');
}

function corpoHtml_(d, dataTxt) {
  const cores = { D: '#E07A1F', I: '#1F5FE0', S: '#12A574', C: '#14284B' };
  const linhas = campos_(d, dataTxt)
    .map(([k, v]) => `<tr><td style="padding:6px 12px;background:#F6F8FB;font-weight:600">${k}</td><td style="padding:6px 12px">${esc_(v)}</td></tr>`).join('');
  const fatores = ['D', 'I', 'S', 'C'].map((f) => {
    const n = Number(d.notas && d.notas[f]) || 1, pct = Math.round(((n - 1) / 6) * 100);
    return `<tr><td style="padding:4px 8px;font-weight:700;color:${cores[f]};white-space:nowrap">${f} · ${NOMES[f]}</td>
      <td style="padding:4px 8px;width:100%"><div style="background:#E3E8EF;border-radius:6px;height:12px"><div style="background:${cores[f]};width:${pct}%;height:12px;border-radius:6px"></div></div></td>
      <td style="padding:4px 8px;font-weight:700">${nota_(d, f)}</td></tr>`;
  }).join('');
  return `<div style="font-family:Arial,sans-serif;color:#0F2A4A;max-width:620px">
    <div style="height:4px;background:linear-gradient(90deg,#1F5FE0,#13A39A,#12A574);border-radius:2px"></div>
    <h2 style="margin:16px 0 4px">Novo teste DISC concluído</h2>
    <p style="margin:0 0 16px;font-size:18px">Padrão <b style="color:${cores[d.predominante] || '#0F2A4A'}">${esc_(d.padrao)}</b> · ${esc_(d.nomePadrao)}</p>
    <table style="border-collapse:collapse;width:100%;font-size:14px;margin-bottom:16px">${fatores}</table>
    <table style="border-collapse:collapse;width:100%;font-size:14px">${linhas}</table>
    <p style="font-size:13px;color:#5E6E85;margin-top:16px">O relatório completo está anexado em PDF. Lembre-se: o DISC é uma autoavaliação e não deve ser usado isoladamente para decisões sobre pessoas.</p>
  </div>`;
}
