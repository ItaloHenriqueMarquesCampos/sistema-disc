/* Fluxo da aplicação: início → dados → questionário (4 etapas) → resultado. */
(function () {
  const { FACTORS, COLORS, INFO, QUESTIONS, POS_LABELS, OBJETIVOS, NIVEIS } = window.DISC;
  const E = window.DiscEngine, R = window.DiscReport, esc = R.esc;
  const KEY = 'perfil-disc-v1';
  const app = document.getElementById('app');
  const ENDPOINT = ((window.DISC_CONFIG || {}).endpoint || '').trim();
  let pdfCache = null; // { key, promise }

  let st = load() || { screen: 'home', person: {}, answers: {}, step: 0, done: false };

  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* armazenamento indisponível */ } }
  function go(screen) { st.screen = screen; save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  function setNav() {
    const order = ['home', 'dados', 'quiz', 'result'], idx = order.indexOf(st.screen);
    document.querySelectorAll('#stepsNav span').forEach((s) => {
      const i = order.indexOf(s.dataset.s);
      s.className = i === idx ? 'on' : i < idx ? 'done' : '';
    });
  }

  function render() {
    setNav();
    if (st.screen === 'dados') return renderForm();
    if (st.screen === 'quiz') return renderQuiz();
    if (st.screen === 'result' && st.done) return renderResult();
    return renderHome();
  }

  /* ---------------- início ---------------- */
  function renderHome() {
    const answered = Object.keys(st.answers).length;
    app.innerHTML = `
      <section class="hero">
        <div class="hero-txt">
          <div class="eyebrow">Avaliação comportamental</div>
          <h1>Descubra o seu <span class="grad">perfil DISC</span></h1>
          <p>Entenda como você tende a agir diante de desafios, pessoas, mudanças e regras. Ao final, veja seus resultados em gráficos e baixe um relatório completo em PDF.</p>
          <div class="hero-cta">
            <button class="btn primary lg" data-act="start">${answered && !st.done ? 'Continuar de onde parei' : 'Começar avaliação'}</button>
            ${st.done ? '<button class="btn ghost lg" data-act="see">Ver meu último resultado</button>' : ''}
            ${answered ? '<button class="btn link" data-act="reset">Recomeçar do zero</button>' : ''}
          </div>
          <div class="stats">
            <div><b>40</b><span>linhas, 10 por fator</span></div>
            <div><b>4</b><span>etapas de 10 linhas</span></div>
            <div><b>~8 min</b><span>em média</span></div>
            <div><b>PDF</b><span>relatório de 12 páginas</span></div>
          </div>
        </div>
        <div class="hero-tiles">${FACTORS.map((f) => `<div class="tile" style="--c:${COLORS[f]};--s:${COLORS[f + 'soft']}"><b>${f}</b><span>${INFO[f].nome}</span><small>${INFO[f].verbo}</small></div>`).join('')}</div>
      </section>
      <section class="how">
        <h2>Como funciona</h2>
        <div class="how-grid">
          <div class="how-card"><span>1</span><b>Preencha seus dados</b><p>Nome, e-mail, cargo e objetivo da avaliação aparecem no relatório.</p></div>
          <div class="how-card"><span>2</span><b>Responda 40 linhas</b><p>Cada linha traz duas frases opostas. Marque, entre seis posições, a que mais se parece com você. Não há posição neutra.</p></div>
          <div class="how-card"><span>3</span><b>Veja os gráficos</b><p>Colunas, radar, distribuição, mapa dos estilos, eixos de ritmo e foco e mais.</p></div>
          <div class="how-card"><span>4</span><b>Receba o PDF</b><p>${ENDPOINT ? 'O relatório chega no seu e-mail e também pode ser baixado na hora' : 'Baixe o relatório'}, com perfil, comunicação, liderança, equipes e plano de desenvolvimento.</p></div>
        </div>
        <div class="callout"><b>Não existe perfil certo ou errado.</b> Responda pensando em como você costuma agir no trabalho, e não em como gostaria de ser. Tentar “acertar” o teste gera um perfil confuso, que não ajuda ninguém.</div>
      </section>`;
  }

  /* ---------------- dados ---------------- */
  function renderForm() {
    const p = st.person;
    const opt = (arr, v) => '<option value="">Selecione…</option>' + arr.map((o) => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('');
    app.innerHTML = `
      <section class="panel">
        <div class="eyebrow">Etapa 1 de 2</div>
        <h1>Seus dados</h1>
        <p class="muted">Essas informações identificam o relatório. Campos com * são obrigatórios.</p>
        <form id="form" class="form" novalidate>
          <label class="full">Nome completo *<input name="nome" required maxlength="80" value="${esc(p.nome || '')}" autocomplete="name"></label>
          <label class="full">E-mail *<input name="email" type="email" required maxlength="100" value="${esc(p.email || '')}" autocomplete="email" inputmode="email" placeholder="voce@exemplo.com"><small class="hint">${ENDPOINT ? 'Seu relatório em PDF será enviado para este e-mail ao concluir o teste.' : 'Usado para identificar o seu relatório.'}</small></label>
          <label>Cargo / função *<input name="cargo" required maxlength="80" value="${esc(p.cargo || '')}"></label>
          <label>Área / departamento<input name="area" maxlength="80" value="${esc(p.area || '')}"></label>
          <label>Empresa / organização<input name="empresa" maxlength="80" value="${esc(p.empresa || '')}" autocomplete="organization"></label>
          <label>Nível<select name="nivel">${opt(NIVEIS, p.nivel)}</select></label>
          <label>Tempo de experiência<select name="experiencia">${opt(['Menos de 1 ano', '1 a 3 anos', '3 a 5 anos', '5 a 10 anos', 'Mais de 10 anos'], p.experiencia)}</select></label>
          <label class="full">Objetivo da avaliação *<select name="objetivo" required>${opt(OBJETIVOS, p.objetivo)}</select></label>
          <label class="check full"><input type="checkbox" name="consent" ${p.consent ? 'checked' : ''} required> Entendo que o DISC é uma autoavaliação de comportamento, que não existe perfil certo ou errado e ${ENDPOINT ? 'que, ao concluir, receberei o relatório no meu e-mail e meus dados e o resultado serão enviados ao responsável pela avaliação' : 'que meus dados ficam apenas neste navegador'}. *</label>
          <div class="err full" id="err"></div>
          <div class="actions full"><button type="button" class="btn ghost" data-go="home">Voltar</button><button class="btn primary">Ir para o questionário</button></div>
        </form>
      </section>`;
    document.getElementById('form').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target), np = {};
      for (const [k, v] of fd.entries()) np[k] = typeof v === 'string' ? v.trim() : v;
      np.consent = !!fd.get('consent');
      const miss = [];
      if (!np.nome) miss.push('nome'); if (!np.cargo) miss.push('cargo'); if (!np.objetivo) miss.push('objetivo');
      if (!np.consent) miss.push('concordância');
      if (!np.email) miss.push('e-mail');
      else if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(np.email)) miss.push('e-mail válido');
      if (miss.length) { document.getElementById('err').textContent = 'Preencha: ' + miss.join(', ') + '.'; return; }
      st.person = np; go('quiz');
    });
  }

  /* ---------------- questionário ---------------- */
  function renderQuiz() {
    const step = st.step, qs = QUESTIONS.slice(step * 10, step * 10 + 10);
    const total = Object.keys(st.answers).length;
    app.innerHTML = `
      <section class="panel quiz">
        <div class="quiz-head">
          <div><div class="eyebrow">Etapa 2 de 2 · Questionário</div><h1>Parte ${step + 1} de 4</h1></div>
          <div class="progress"><div class="pbar"><i style="width:${(total / 40) * 100}%"></i></div><span>${total} de 40 respondidas</span></div>
        </div>
        <div class="dots">${[0, 1, 2, 3].map((i) => `<span class="${i === step ? 'on' : i < step ? 'done' : ''}">${i + 1}</span>`).join('')}</div>
        <p class="muted">Em cada linha, marque a posição que mais se parece com você. Quanto mais perto de uma frase, mais ela descreve você. Atenção: as frases mudam de lado.</p>
        <div class="scale-legend"><span>Muito</span><span>Bastante</span><span>Um pouco</span><span>Um pouco</span><span>Bastante</span><span>Muito</span></div>
        <ol class="qlist" start="${step * 10 + 1}">
          ${qs.map((q, i) => `
            <li class="q ${st.answers[q.id] !== undefined ? 'ok' : ''}" id="q${q.id}">
              <div class="q-n">${step * 10 + i + 1}</div>
              <div class="q-a">${esc(q.esquerda)}</div>
              <div class="q-opts" role="radiogroup" aria-label="Linha ${step * 10 + i + 1}">
                ${[0, 1, 2, 3, 4, 5].map((pos) => `<button type="button" role="radio" aria-checked="${st.answers[q.id] === pos}" aria-label="${POS_LABELS[pos]} ${pos < 3 ? 'frase da esquerda' : 'frase da direita'}" class="opt s${pos} ${st.answers[q.id] === pos ? 'sel' : ''}" data-q="${q.id}" data-p="${pos}"></button>`).join('')}
              </div>
              <div class="q-b">${esc(q.direita)}</div>
            </li>`).join('')}
        </ol>
        <div class="err" id="err"></div>
        <div class="actions"><button class="btn ghost" data-act="prev">${step === 0 ? 'Voltar aos dados' : 'Parte anterior'}</button><button class="btn primary" data-act="next">${step === 3 ? 'Ver meu resultado' : 'Próxima parte'}</button></div>
      </section>`;
  }

  function answer(qid, pos) {
    st.answers[qid] = pos; save();
    const li = document.getElementById('q' + qid);
    li.classList.add('ok');
    li.querySelectorAll('.opt').forEach((b) => { const on = +b.dataset.p === pos; b.classList.toggle('sel', on); b.setAttribute('aria-checked', on); });
    const total = Object.keys(st.answers).length;
    document.querySelector('.pbar i').style.width = (total / 40) * 100 + '%';
    document.querySelector('.progress span').textContent = `${total} de 40 respondidas`;
    const idx = QUESTIONS.findIndex((q) => q.id === qid);
    const next = QUESTIONS[idx + 1];
    if (next && Math.floor((idx + 1) / 10) === st.step && st.answers[next.id] === undefined) {
      const el = document.getElementById('q' + next.id);
      if (el) { const r = el.getBoundingClientRect(); if (r.bottom > window.innerHeight - 40) window.scrollBy({ top: r.top - window.innerHeight / 3, behavior: 'smooth' }); }
    }
  }

  function nextStep() {
    const qs = QUESTIONS.slice(st.step * 10, st.step * 10 + 10);
    const missing = qs.filter((q) => st.answers[q.id] === undefined);
    if (missing.length) {
      document.getElementById('err').textContent = `Faltam ${missing.length} linha(s) nesta parte.`;
      const el = document.getElementById('q' + missing[0].id);
      el.classList.add('miss'); el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => el.classList.remove('miss'), 1600);
      return;
    }
    if (st.step < 3) { st.step++; save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    st.done = true; st.person.data = new Date().toISOString(); go('result');
  }

  /* ---------------- resultado ---------------- */
  function renderResult() {
    const r = E.compute(st.answers), p = st.person, f1 = r.primary;
    app.innerHTML = `
      <section class="result">
        <div class="res-head">
          <div>
            <div class="eyebrow">Resultado de ${esc(p.nome)}</div>
            <h1>Seu padrão é <span style="color:${COLORS[f1]}">${r.code}</span> · ${r.pattern[0]}</h1>
            <p class="muted">${r.pattern[1]}</p>
          </div>
          <div class="res-actions">
            <button class="btn primary lg" data-act="pdf">⬇ Baixar relatório em PDF</button>
            <button class="btn ghost" data-act="preview">Pré-visualizar relatório</button>
            <button class="btn link" data-act="redo">Refazer o teste</button>
            <div id="sendStatus" class="send-status" hidden></div>
          </div>
        </div>
        <div class="kpis">
          <div class="kpi" style="--c:${COLORS[f1]}"><b>${f1} ${E.fmt(r.scores[f1])}</b><span>Fator predominante · ${INFO[f1].nome}</span></div>
          <div class="kpi" style="--c:#0F2A4A"><b>${r.code}</b><span>Padrão do perfil</span></div>
          <div class="kpi" style="--c:#12A574"><b>${r.altos.length} de 4</b><span>Fatores em intensidade alta</span></div>
          <div class="kpi" style="--c:#E07A1F"><b>${E.fmt(r.amplitude)}</b><span>Distância maior × menor fator</span></div>
        </div>
        <div class="cards">
          <div class="c"><h3>Gráfico DISC</h3>${E.bars(r.scores)}</div>
          <div class="c"><h3>Radar do perfil</h3>${E.radar(r.scores)}</div>
          <div class="c"><h3>Mapa dos estilos</h3><div class="narrow">${E.styleMap(r)}</div></div>
          <div class="c"><h3>Peso de cada fator</h3><div class="narrow">${E.donut(r.pct, [r.code, 'padrão'])}</div></div>
          <div class="c wide"><h3>Distribuição do perfil</h3>${E.stacked(r.pct)}
            <h3 class="mt">Eixos do modelo</h3>
            <small class="ax">Ritmo</small>${E.axisBar(r.ritmo, '◀ Ponderado', 'Ativo ▶', { c1: COLORS.S, c2: COLORS.D })}
            <small class="ax">Foco</small>${E.axisBar(r.foco, '◀ Tarefas', 'Pessoas ▶', { c1: COLORS.C, c2: COLORS.I })}
          </div>
          <div class="c"><h3>Intensidade (0–100)</h3>${E.hbars(r.scores, { order: r.order })}</div>
          <div class="c"><h3>Seu padrão entre os 16</h3><div class="narrow">${E.patternGrid(r.code)}</div></div>
          <div class="c"><h3>Dispersão das respostas</h3>${E.strip(r.values)}</div>
          <div class="c"><h3>Evolução nas 4 etapas</h3>${E.stepsLine(r.steps)}</div>
        </div>
        <div class="factors">${r.order.map((f) => {
          const lv = r.scores[f] >= 4 ? 'alta' : 'baixa';
          return `<div class="fx" style="--c:${COLORS[f]};--s:${COLORS[f + 'soft']}"><div class="fx-h"><b>${f}</b><div><strong>${INFO[f].nome} ${lv}</strong><span>${E.fmt(r.scores[f])} de 7</span></div></div><p>${INFO[f][lv].resumo}</p><p><b>Forças:</b> ${INFO[f][lv].forcas}</p><p><b>Atenção:</b> ${INFO[f][lv].atencao}</p></div>`;
        }).join('')}</div>
        <div class="callout"><b>Lembre-se:</b> o DISC mostra tendências de comportamento em um momento da vida. Ele não mede competência nem caráter e não deve ser usado isoladamente para decisões sobre pessoas.</div>
        <div id="preview" class="preview" hidden></div>
      </section>`;
    setTimeout(autoSend, 400);
  }

  /* PDF gerado uma vez por resultado e reaproveitado no download e no envio. */
  function getPdf(onProgress) {
    const key = JSON.stringify([st.answers, st.person]);
    if (pdfCache && pdfCache.key === key) return pdfCache.promise;
    const box = document.createElement('div');
    document.getElementById('reportRoot').appendChild(box);
    box.innerHTML = R.build(st.person, E.compute(st.answers));
    const promise = R.makePdf(box, onProgress).finally(() => box.remove());
    pdfCache = { key, promise };
    promise.catch(() => { if (pdfCache && pdfCache.promise === promise) pdfCache = null; });
    return promise;
  }

  function fileName() {
    const nome = (st.person.nome || 'participante').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
    return `Relatorio-DISC_${nome}.pdf`;
  }

  function blobToBase64(blob) {
    return new Promise((ok, fail) => {
      const fr = new FileReader();
      fr.onload = () => ok(String(fr.result).split(',')[1]);
      fr.onerror = () => fail(fr.error);
      fr.readAsDataURL(blob);
    });
  }

  function setSend(state, info) {
    const el = document.getElementById('sendStatus');
    if (!el) return;
    el.hidden = false;
    el.className = 'send-status ' + state;
    el.innerHTML = {
      sending: '<span class="dot"></span> Registrando o resultado…',
      ok: {
        enviado: `✓ Relatório enviado para <b>${esc(st.person.email || '')}</b>`,
        limite: '✓ Resultado registrado. O limite de envios para este e-mail foi atingido: baixe o PDF acima.',
        erro: '✓ Resultado registrado, mas não foi possível enviar para o seu e-mail: baixe o PDF acima.'
      }[info] || '✓ Resultado registrado',
      fail: 'Não foi possível registrar o resultado. <button class="btn link" data-act="resend">Tentar novamente</button>'
    }[state];
  }

  /* Envia o resultado (resumo + PDF) para o e-mail do responsável, via Google Apps Script. */
  let sending = false;
  async function autoSend() {
    if (!ENDPOINT || st.demo || !st.done || sending) return;
    if (st.sent) return setSend('ok', st.sentInfo);
    sending = true; setSend('sending');
    const sendingEl = document.getElementById('sendStatus');
    if (sendingEl && st.person.email) sendingEl.innerHTML = `<span class="dot"></span> Enviando o relatório para <b>${esc(st.person.email)}</b>…`;
    try {
      const r = E.compute(st.answers), p = st.person;
      const pdf = await blobToBase64(await getPdf());
      const payload = {
        nome: p.nome, email: p.email || '', cargo: p.cargo || '', area: p.area || '', empresa: p.empresa || '',
        nivel: p.nivel || '', experiencia: p.experiencia || '', objetivo: p.objetivo || '', data: p.data,
        padrao: r.code, nomePadrao: r.pattern[0], predominante: r.primary,
        notas: r.scores, intensidade: Object.fromEntries(FACTORS.map((f) => [f, E.to100(r.scores[f])])),
        respostas: st.answers, arquivo: fileName(), pdf
      };
      const body = JSON.stringify(payload);
      let ok = false, info;
      try {
        const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
        const j = await res.json();
        ok = !!(j && j.ok); info = j && j.participante;
        if (!ok) console.warn('Envio recusado:', j);
      } catch (e) {
        // Sem leitura da resposta (CORS): envia em modo opaco e considera registrado.
        await fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
        ok = true;
      }
      if (!ok) throw new Error('envio recusado');
      st.sent = true; st.sentInfo = info; save(); setSend('ok', info);
    } catch (e) {
      console.error(e); setSend('fail');
    } finally { sending = false; }
  }

  async function downloadPdf() {
    const ov = document.getElementById('overlay'); ov.hidden = false;
    const sub = document.getElementById('ovSub');
    sub.textContent = 'Preparando as páginas';
    try {
      const blob = await getPdf((i, n) => { sub.textContent = `Página ${i} de ${n}`; });
      ov.hidden = true;
      await R.savePdf(blob, fileName());
    } catch (e) {
      console.error(e);
      if (!(e && e.code === 'declined')) showMsg('Não foi possível baixar o PDF aqui. Tente novamente ou abra em outro navegador.');
    } finally { ov.hidden = true; }
  }

  function showMsg(m) {
    let el = document.getElementById('msg');
    if (!el) { el = document.createElement('div'); el.id = 'msg'; el.className = 'callout'; document.querySelector('.res-head').after(el); }
    el.textContent = m;
  }

  function preview() {
    const box = document.getElementById('preview');
    if (!box.hidden) { box.hidden = true; return; }
    box.innerHTML = `<div class="pv-in">${R.build(st.person, E.compute(st.answers))}</div>`;
    box.hidden = false;
    box.scrollIntoView({ behavior: 'smooth' });
  }

  /* ---------------- eventos ---------------- */
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-act],[data-go],.opt');
    if (!t) return;
    if (t.classList.contains('opt')) return answer(+t.dataset.q, +t.dataset.p);
    if (t.dataset.go) { ev.preventDefault(); return go(t.dataset.go); }
    const a = t.dataset.act;
    if (a === 'start') return go(st.person.nome && st.person.consent ? (st.done ? 'dados' : Object.keys(st.answers).length ? 'quiz' : 'dados') : 'dados');
    if (a === 'see') return go('result');
    if (a === 'reset' || a === 'redo') {
      if (t.dataset.armed !== '1') { t.dataset.armed = '1'; t.textContent = 'Clique de novo para apagar as respostas'; setTimeout(() => { if (t.isConnected) { t.dataset.armed = ''; t.textContent = a === 'redo' ? 'Refazer o teste' : 'Recomeçar do zero'; } }, 4000); return; }
      st = { screen: 'dados', person: st.person, answers: {}, step: 0, done: false }; save(); return render();
    }
    if (a === 'prev') { if (st.step === 0) return go('dados'); st.step--; save(); render(); return window.scrollTo({ top: 0 }); }
    if (a === 'next') return nextStep();
    if (a === 'pdf') return downloadPdf();
    if (a === 'preview') return preview();
    if (a === 'resend') return autoSend();
  });

  // ?demo=1 preenche respostas aleatórias para demonstração
  if (/[?&]demo/.test(location.search)) {
    st = { screen: 'result', step: 3, done: true, demo: true, answers: {}, person: { nome: 'Pessoa Demonstração', cargo: 'Analista de Projetos', area: 'Operações', empresa: 'Empresa Exemplo', nivel: 'Analista / técnico', experiencia: '3 a 5 anos', objetivo: 'Autoconhecimento', consent: true, data: new Date().toISOString() } };
    const m = location.search.match(/demo=(\d),(\d),(\d),(\d)/);
    const bias = m ? { D: +m[1], I: +m[2], S: +m[3], C: +m[4] } : { D: 1, I: 4, S: 3, C: 2 };
    QUESTIONS.forEach((q) => { let pos = Math.max(0, Math.min(5, bias[q.f] + Math.round(Math.random() * 2 - 1))); st.answers[q.id] = q.inv ? 5 - pos : pos; });
  }
  if (ENDPOINT) document.getElementById('footNote').textContent = 'Ao concluir o teste, você recebe o relatório no seu e-mail, e seus dados e o resultado são enviados ao responsável pela avaliação. Metodologia baseada no modelo de William M. Marston.';
  render();
})();
