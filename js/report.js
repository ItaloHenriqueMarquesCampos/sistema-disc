/* Monta o relatório em páginas A4 (HTML) e gera o PDF. */
window.DiscReport = (function () {
  const { FACTORS, COLORS, INFO, PATTERNS, PAIRS } = window.DISC;
  const E = window.DiscEngine;
  const fmt = E.fmt;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nivel = (v) => (v >= 4 ? 'alta' : 'baixa');
  const chip = (f) => `<span class="fchip" style="background:${COLORS[f]}">${f}</span>`;
  const pairKey = (a, b) => (a === b ? a + a : FACTORS.indexOf(a) < FACTORS.indexOf(b) ? a + b : b + a);

  const TOC = [
    ['01', 'Sobre este relatório e seus dados'],
    ['02', 'Visão geral do perfil'],
    ['03', 'Distribuição e mapa dos estilos'],
    ['04', 'Intensidade dos fatores e seu padrão'],
    ['05', 'Os quatro fatores em detalhe'],
    ['06', 'Seu estilo no dia a dia'],
    ['07', 'Comunicação, liderança e conflitos'],
    ['08', 'Relação com outros estilos'],
    ['09', 'Plano de desenvolvimento individual'],
    ['10', 'Consistência das respostas, glossário e limites']
  ];

  function page(n, total, section, body, person) {
    return `<section class="pg">
      <header class="pg-h"><div class="brand">${logo()}<span>Perfil<b>DISC</b></span></div><div class="pg-sec">${section}</div></header>
      <div class="pg-bar"></div>
      <div class="pg-b">${body}</div>
      <footer class="pg-f"><span>Relatório DISC · ${esc(person.nome)}</span><b>${n} / ${total}</b></footer>
    </section>`;
  }

  function logo(size = 26) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 26 26"><rect x="0" y="0" width="12" height="12" rx="3" fill="${COLORS.D}"/><rect x="14" y="0" width="12" height="12" rx="3" fill="${COLORS.I}"/><rect x="0" y="14" width="12" height="12" rx="3" fill="${COLORS.C}"/><rect x="14" y="14" width="12" height="12" rx="3" fill="${COLORS.S}"/></svg>`;
  }

  const eyebrow = (t) => `<div class="eyebrow">${t}</div>`;
  const h1 = (t) => `<h1>${t}</h1>`;

  function cover(p, r) {
    const d = new Date(p.data);
    return `<section class="pg cover">
      <div class="cv-top">${logo(40)}<span>Perfil<b>DISC</b></span></div>
      <div class="cv-mid">
        <div class="cv-kicker">Relatório individual de perfil comportamental</div>
        <div class="cv-title">Relatório DISC</div>
        <div class="cv-name">${esc(p.nome)}</div>
        <div class="cv-meta">${[p.cargo, p.empresa].filter(Boolean).map(esc).join(' · ') || '&nbsp;'}</div>
        <div class="cv-tiles">${FACTORS.map((f) => `<div class="cv-tile ${r.primary === f ? 'on' : ''}"><b>${f}</b><span>${fmt(r.scores[f])}</span></div>`).join('')}</div>
        <div class="cv-pattern"><span>Padrão do perfil</span><b>${r.code} · ${r.pattern[0]}</b></div>
      </div>
      <div class="cv-circle"></div>
      <div class="cv-foot"><b>Aplicado em ${d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</b><br>Objetivo: ${esc(p.objetivo || 'Autoconhecimento')} · Documento confidencial</div>
    </section>`;
  }

  function pAbout(p, r) {
    const rows = [
      ['Nome', p.nome], ['E-mail', p.email], ['Cargo / função', p.cargo], ['Área / departamento', p.area],
      ['Empresa / organização', p.empresa], ['Nível', p.nivel], ['Tempo de experiência', p.experiencia],
      ['Objetivo da avaliação', p.objetivo], ['Data de aplicação', new Date(p.data).toLocaleString('pt-BR')]
    ].filter((x) => x[1]);
    return `${eyebrow('Conteúdo')}${h1('Sumário')}
      <div class="toc">${TOC.map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>
      ${eyebrow('01 · Sobre este relatório')}<h2>Seus dados</h2>
      <table class="kv">${rows.map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('')}</table>
      <div class="grid4 mt">${FACTORS.map((f) => `<div class="fcard" style="background:${COLORS[f + 'soft']}"><div class="fc-h">${chip(f)}<b>${INFO[f].nome}</b></div><p>${INFO[f].pergunta}</p></div>`).join('')}</div>
      <div class="note blue mt"><b>Como ler:</b> cada fator recebe uma nota de 1 a 7, que é a média das suas 10 respostas. De 4 para cima a intensidade é <b>alta</b>; abaixo de 4, <b>baixa</b>. Não existe perfil certo, errado, melhor ou pior: cada estilo traz forças e pontos de atenção.</div>`;
  }

  function pOverview(p, r) {
    const f1 = r.primary, f2 = r.secondary, low = r.order[3];
    return `${eyebrow('02 · Resultado')}${h1('Visão geral do perfil')}
      <div class="kpis">
        <div class="kpi" style="background:${COLORS[f1 + 'soft']}"><b style="color:${COLORS[f1]}">${f1} ${fmt(r.scores[f1])}</b><span>Fator predominante · ${INFO[f1].nome}</span></div>
        <div class="kpi" style="background:#EEF2F8"><b>${r.code}</b><span>Padrão · ${r.pattern[0]}</span></div>
        <div class="kpi" style="background:#E7F6F1"><b style="color:#0E8A61">${r.altos.length} de 4</b><span>Fatores em intensidade alta</span></div>
        <div class="kpi" style="background:#FFF4E6"><b style="color:#C9721A">${fmt(r.amplitude)}</b><span>Distância entre o maior e o menor fator</span></div>
      </div>
      <div class="grid2 mt">
        <div class="card"><h3>Gráfico DISC (colunas)</h3>${E.bars(r.scores)}<p class="small">Cada coluna é um fator. A linha tracejada marca o meio da escala (4).</p></div>
        <div class="card"><h3>Radar do perfil</h3>${E.radar(r.scores)}<p class="small">A forma se estende para os fatores mais fortes.</p></div>
      </div>
      <div class="card mt accent" style="border-left-color:${COLORS[f1]}">
        <h3>Leitura rápida</h3>
        <p>${INFO[f1][nivel(r.scores[f1])].resumo}</p>
        <p class="mt-s">O segundo fator mais alto é <b style="color:${COLORS[f2]}">${INFO[f2].nome} (${fmt(r.scores[f2])})</b>, que ${r.combina ? 'combina com o predominante e forma o padrão <b>' + r.code + '</b>' : 'modula o estilo, mas fica distante o bastante para o padrão levar só a letra <b>' + f1 + '</b>'}. O fator mais baixo é <b style="color:${COLORS[low]}">${INFO[low].nome} (${fmt(r.scores[low])})</b>. ${INFO[low][nivel(r.scores[low])].resumo}</p>
      </div>
      <h2 class="mt">Três pontos-chave do seu perfil</h2>
      <div class="grid3">
        <div class="card sm" style="border-top:4px solid ${COLORS[f1]}"><b>Zona de conforto</b><p>${INFO[f1].nome} (${fmt(r.scores[f1])}) é o jeito que aparece com mais naturalidade: ${INFO[f1][nivel(r.scores[f1])].forcas.charAt(0).toLowerCase() + INFO[f1][nivel(r.scores[f1])].forcas.slice(1)}</p></div>
        <div class="card sm" style="border-top:4px solid ${COLORS[f2]}"><b>Modulador</b><p>${INFO[f2].nome} (${fmt(r.scores[f2])}) ajusta o estilo principal. Ao decidir: ${INFO[f2].decidir.charAt(0).toLowerCase() + INFO[f2].decidir.slice(1)}</p></div>
        <div class="card sm" style="border-top:4px solid ${COLORS[low]}"><b>O que você faz menos</b><p>Com ${INFO[low].nome} ${nivel(r.scores[low])} (${fmt(r.scores[low])}), comportamentos como ${INFO[low].altaAdj.slice(0, 3).join(', ').toLowerCase()} tendem a aparecer menos.</p></div>
      </div>`;
  }

  function pDistribution(p, r) {
    const ritmoTxt = r.ritmo > 0.5 ? 'mais <b>ativo</b>: rápido, assertivo e voltado à ação' : r.ritmo < -0.5 ? 'mais <b>ponderado</b>: reflexivo, cauteloso e moderado' : '<b>equilibrado</b> entre ação e reflexão';
    const focoTxt = r.foco > 0.5 ? 'mais voltado a <b>pessoas</b>: aceitação, relações e clima' : r.foco < -0.5 ? 'mais voltado a <b>tarefas</b>: lógica, resultados e questionamento' : '<b>equilibrado</b> entre tarefas e pessoas';
    return `${eyebrow('03 · Leitura visual')}${h1('Distribuição e mapa dos estilos')}
      <div class="grid2">
        <div class="card center"><h3>Peso de cada fator</h3>${E.donut(r.pct, [r.code, 'padrão do perfil'], { size: 230 })}</div>
        <div class="card center"><h3>Mapa dos estilos</h3>${E.styleMap(r, { size: 260 })}</div>
      </div>
      <div class="card mt"><h3>Distribuição do perfil</h3>${E.stacked(r.pct)}<p class="small">Mostra quanto cada fator pesa no conjunto. Fatias parecidas indicam versatilidade; uma fatia dominante indica um estilo bem marcado.</p></div>
      <div class="card mt"><h3>Os dois eixos do modelo</h3>
        <div class="axis-l">Ritmo</div>${E.axisBar(r.ritmo, '◀ Ponderado (S + C)', 'Ativo (D + I) ▶', { c1: COLORS.S, c2: COLORS.D })}
        <div class="axis-l mt-s">Foco</div>${E.axisBar(r.foco, '◀ Tarefas (D + C)', 'Pessoas (I + S) ▶', { c1: COLORS.C, c2: COLORS.I })}
        <p class="mt-s">Seu ritmo é ${ritmoTxt}. Seu foco é ${focoTxt}. O ponto no mapa fica no quadrante de <b style="color:${COLORS[r.primary]}">${INFO[r.primary].nome}</b>.</p>
      </div>`;
  }

  function pIntensity(p, r) {
    const adj = FACTORS.map((f) => {
      const hi = r.scores[f] >= 4;
      return `<div class="adj"><div class="adj-h" style="color:${COLORS[f]}">${chip(f)} ${INFO[f].nome} ${hi ? 'alta' : 'baixa'}</div><div class="tags">${(hi ? INFO[f].altaAdj : INFO[f].baixaAdj).map((a) => `<span style="border-color:${COLORS[f]}55">${a}</span>`).join('')}</div></div>`;
    }).join('');
    return `${eyebrow('04 · Intensidade')}${h1('Intensidade dos fatores e seu padrão')}
      <div class="card"><h3>Ranking dos fatores (escala 0–100)</h3>${E.hbars(r.scores, { order: r.order })}<p class="small">A linha tracejada marca o meio da escala (50 = nota 4).</p></div>
      <div class="grid2 mt">
        <div class="card"><h3>Palavras que descrevem você</h3>${adj}</div>
        <div class="card center"><h3>Seu padrão entre os 16</h3>${E.patternGrid(r.code)}</div>
      </div>
      <div class="pattern-box mt" style="background:linear-gradient(120deg, ${COLORS[r.primary]}, ${COLORS[r.combina ? r.secondary : r.primary]}dd)">
        <div class="pb-code">${r.code}</div><div><div class="pb-name">${r.pattern[0]}</div><div class="pb-desc">${r.pattern[1]}</div></div>
      </div>`;
  }

  function factorBlock(f, r) {
    const lvl = nivel(r.scores[f]), t = INFO[f][lvl];
    return `<div class="fblock">
      <div class="fb-head" style="background:${COLORS[f]}"><span class="fb-l">${f}</span><div><b>${INFO[f].nome}</b><small>${INFO[f].pergunta}</small></div></div>
      <div class="fb-body">
        <div class="fb-g">${E.gauge(r.scores[f], COLORS[f], { w: 190 })}<div class="fb-n">${E.to100(r.scores[f])}/100</div></div>
        <div class="fb-t">
          <p>${t.resumo}</p>
          <p><b>Forças:</b> ${t.forcas}</p>
          <p><b>Atenção:</b> ${t.atencao}</p>
          <p><b>Costuma render em:</b> ${t.rende}</p>
        </div>
      </div></div>`;
  }

  function pFactors(r, a, b, part) {
    return `${eyebrow('05 · Os fatores' + (part ? ' (cont.)' : ''))}${h1(part ? 'Os quatro fatores em detalhe (cont.)' : 'Os quatro fatores em detalhe')}
      ${part ? '' : '<p class="lead">Cada fator é lido pela intensidade. Fatores altos aparecem com mais naturalidade; fatores baixos também informam: mostram o que você tende a fazer menos.</p>'}
      ${factorBlock(a, r)}${factorBlock(b, r)}
      ${part ? `<h2>Resumo dos quatro fatores</h2>
      <table class="tbl"><thead><tr><th style="width:150px">Fator</th><th style="width:60px">Nota</th><th style="width:80px">0–100</th><th style="width:90px">Intensidade</th><th>Palavras-chave</th></tr></thead>
      <tbody>${r.order.map((f) => `<tr><td>${chip(f)} <b>${INFO[f].nome}</b></td><td><b style="color:${COLORS[f]}">${fmt(r.scores[f])}</b></td><td>${E.to100(r.scores[f])}</td><td>${nivel(r.scores[f])}</td><td>${(r.scores[f] >= 4 ? INFO[f].altaAdj : INFO[f].baixaAdj).slice(0, 4).join(' · ')}</td></tr>`).join('')}</tbody></table>` : ''}`;
  }

  function pDaily(p, r) {
    const f1 = r.primary, f2 = r.secondary, F = INFO[f1];
    const rows = [['O que motiva', 'motiva'], ['O que evita', 'evita'], ['Sob pressão', 'pressao'], ['Ambiente ideal', 'ambiente'], ['Para crescer', 'crescer']];
    return `${eyebrow('06 · Comportamento')}${h1('Seu estilo no dia a dia')}
      <p class="lead">Baseado no fator predominante <b style="color:${COLORS[f1]}">${F.nome}</b>${r.combina ? `, com influência de <b style="color:${COLORS[f2]}">${INFO[f2].nome}</b>` : ''}.</p>
      <table class="tbl"><thead><tr><th style="width:150px"></th><th>${chip(f1)} ${F.nome} (predominante)</th><th>${chip(f2)} ${INFO[f2].nome} (2º fator${r.combina ? '' : ', influência menor'})</th></tr></thead>
      <tbody>${rows.map(([l, k]) => `<tr><td><b>${l}</b></td><td>${F[k]}</td><td>${INFO[f2][k]}</td></tr>`).join('')}</tbody></table>
      <h2 class="mt">Em situações do dia a dia</h2>
      <div class="grid3">${[['Ao decidir', 'decidir'], ['Ao planejar', 'planejar'], ['Num conflito', 'conflito']].map(([l, k]) => `<div class="card sm"><b>${l}</b><p>${F[k]}</p></div>`).join('')}</div>
      <h2 class="mt">Como as pessoas podem conversar com você</h2>
      <div class="grid2">
        <div class="note green"><b>Funciona</b><br>${F.conversar}${r.combina ? ' ' + INFO[f2].conversar : ''}</div>
        <div class="note orange"><b>Costuma atrapalhar</b><br>${F.evitar}${r.combina ? ' ' + INFO[f2].evitar : ''}</div>
      </div>
      <h2 class="mt">Situações para explorar em entrevistas e feedbacks</h2>
      <p class="small" style="margin-top:0">Perguntas sobre situações vividas (“conte uma vez em que…”) revelam mais do que perguntas hipotéticas.</p>
      <table class="kv sm">${[f1, f2].map((f) => `<tr><th>${chip(f)} ${INFO[f].nome}</th><td>${INFO[f].entrevista}</td></tr>`).join('')}</table>`;
  }

  function pComm(p, r) {
    const f1 = r.primary, f2 = r.secondary;
    const lead = [f1, f2].filter((f, i) => i === 0 || r.scores[f] >= 4);
    return `${eyebrow('07 · Relações de trabalho')}${h1('Comunicação, liderança e conflitos')}
      <h2>Seu estilo de liderança</h2>
      <div class="grid2">${lead.map((f) => `<div class="card" style="background:${COLORS[f + 'soft']};border:0"><b style="color:${COLORS[f]}">${INFO[f].lideranca[0]}</b><p>${INFO[f].lideranca[1]}</p></div>`).join('')}
      ${lead.length === 1 ? `<div class="card"><b>Fator de apoio</b><p>O segundo fator (${INFO[f2].nome}, ${fmt(r.scores[f2])}) fica abaixo do meio da escala ou distante do predominante. Seu estilo de liderança tende a ser mais “puro” e bem marcado.</p></div>` : ''}</div>
      <h2 class="mt">Feedback que funciona com você</h2>
      <table class="tbl"><thead><tr><th style="width:90px">Fator</th><th>Para receber feedback</th><th>Para motivar</th></tr></thead>
      <tbody>${r.order.map((f) => `<tr class="${r.scores[f] >= 4 ? '' : 'dim'}"><td>${chip(f)} <small>${fmt(r.scores[f])}</small></td><td>${INFO[f].feedback}</td><td>${INFO[f].motiva}</td></tr>`).join('')}</tbody></table>
      <p class="small">Linhas esmaecidas: fatores de intensidade baixa (pesam menos no seu estilo).</p>
      <h2 class="mt">Você no conflito</h2>
      <div class="grid2">
        <div class="note green"><b>Forma saudável</b><br>${INFO[f1].conflitoSaudavel}${r.combina ? ' ' + INFO[f2].conflitoSaudavel : ''}</div>
        <div class="note orange"><b>Forma pouco saudável (sob tensão)</b><br>${INFO[f1].conflitoRisco}${r.combina ? ' ' + INFO[f2].conflitoRisco : ''}</div>
      </div>
      <h2 class="mt">Onde seu estilo costuma render mais</h2>
      <div class="grid2">
        <div class="card sm"><b style="color:${COLORS[f1]}">${INFO[f1].nome} ${nivel(r.scores[f1])}</b><p>${INFO[f1][nivel(r.scores[f1])].rende}</p></div>
        <div class="card sm"><b style="color:${COLORS[f2]}">${INFO[f2].nome} ${nivel(r.scores[f2])}</b><p>${INFO[f2][nivel(r.scores[f2])].rende}</p></div>
      </div>`;
  }

  function pRelations(p, r) {
    const f1 = r.primary;
    const team = { D: 'puxar a ação e as decisões', I: 'engajar e comunicar', S: 'sustentar o ritmo e a harmonia', C: 'garantir a qualidade e os critérios' };
    return `${eyebrow('08 · Equipes')}${h1('Relação com outros estilos')}
      <p class="lead">Como o seu estilo predominante (${chip(f1)} ${INFO[f1].nome}) tende a se relacionar com pessoas de cada estilo.</p>
      <table class="tbl"><thead><tr><th style="width:120px">Com pessoas…</th><th>Tendência e como facilitar</th><th style="width:170px">Como falar com elas</th></tr></thead>
      <tbody>${FACTORS.map((f) => `<tr><td>${chip(f)} <b>${INFO[f].nome}</b></td><td>${PAIRS[pairKey(f1, f)]}</td><td class="small">${INFO[f].conversar.split('.')[0]}.</td></tr>`).join('')}</tbody></table>
      <h2 class="mt">Sua contribuição para a equipe</h2>
      <div class="grid2">
        <div class="card"><h3>Papel natural</h3><p>Equipes equilibradas combinam quem puxa a ação (D), quem engaja (I), quem sustenta o ritmo (S) e quem garante a qualidade (C). Pelo seu perfil, você tende a contribuir principalmente para <b>${team[f1]}</b>${r.combina ? ` e para <b>${team[r.secondary]}</b>` : ''}.</p></div>
        <div class="card"><h3>Quem complementa você</h3><p>O fator mais baixo do seu perfil é <b style="color:${COLORS[r.order[3]]}">${INFO[r.order[3]].nome}</b>. Pessoas com esse fator alto costumam cobrir o que você faz menos: <b>${team[r.order[3]]}</b>. Busque essa parceria em projetos importantes.</p></div>
      </div>
      <div class="note blue mt"><b>Roteiro para uma conversa difícil:</b> identifique o estilo da outra pessoa · escolha o formato (direto e curto para D, acolhedor para I, reservado e com tempo para S, estruturado e com dados para C) · descreva fatos, sem rótulos · ouça até o fim · combine um próximo passo e uma data.</div>`;
  }

  function pPdi(p, r) {
    const f1 = r.primary, low = r.order[3];
    return `${eyebrow('09 · Desenvolvimento')}${h1('Plano de desenvolvimento individual')}
      <p class="lead">A ideia não é mudar seu estilo, e sim ampliar o repertório para agir bem em situações que pedem outro estilo.</p>
      <table class="tbl"><thead><tr><th style="width:170px">Foco</th><th>Competências para desenvolver</th><th>Prática semanal</th></tr></thead><tbody>
        <tr><td>${chip(f1)} <b>Equilibrar o predominante</b></td><td>${INFO[f1].competencias}</td><td>${INFO[f1].pratica}</td></tr>
        <tr><td>${chip(low)} <b>Ampliar o fator mais baixo</b></td><td>Exercitar comportamentos de ${INFO[low].nome.toLowerCase()} alta: ${INFO[low].altaAdj.slice(0, 3).join(', ').toLowerCase()}.</td><td>${{ D: 'Tomar uma decisão por semana sem esperar consenso total.', I: 'Apresentar um resultado seu para a equipe toda semana.', S: 'Concluir uma tarefa do começo ao fim antes de abrir outra.', C: 'Revisar uma entrega com checklist antes de enviar.' }[low]}</td></tr>
      </tbody></table>
      <h2 class="mt">Roteiro de 90 dias</h2>
      <div class="grid3">
        <div class="card sm step"><span>30 dias</span><b>Observar</b><p>Anote situações em que seu estilo ${INFO[f1].nome.toLowerCase()} ajudou e em que atrapalhou. Peça a duas pessoas um retorno sincero.</p></div>
        <div class="card sm step"><span>60 dias</span><b>Praticar</b><p>Aplique a prática semanal e escolha uma situação real por semana para usar um comportamento do fator ${INFO[low].nome.toLowerCase()}.</p></div>
        <div class="card sm step"><span>90 dias</span><b>Consolidar</b><p>Revise os registros, compare com o início e defina os próximos dois comportamentos para desenvolver.</p></div>
      </div>
      <h2 class="mt">Perguntas para reflexão</h2>
      <ol class="qs">
        <li>Em que situações recentes meu jeito de agir (${INFO[f1].altaAdj.slice(0, 2).join(', ').toLowerCase()}) trouxe o melhor resultado?</li>
        <li>Quando estou sob pressão, ${INFO[f1].pressao.charAt(0).toLowerCase() + INFO[f1].pressao.slice(1)} Como posso perceber isso mais cedo?</li>
        <li>Quem na minha equipe tem ${INFO[low].nome} alta e o que posso aprender com essa pessoa?</li>
        <li>Que ambiente de trabalho tira o melhor de mim? (${INFO[f1].ambiente.charAt(0).toLowerCase() + INFO[f1].ambiente.slice(1)})</li>
      </ol>
      <div class="sign mt"><div><span></span>Assinatura do participante</div><div><span></span>Gestor / facilitador</div></div>`;
  }

  function pConsistency(p, r) {
    const spread = FACTORS.map((f) => r.desvio[f]);
    const maxSd = Math.max(...spread);
    const fMax = FACTORS[spread.indexOf(maxSd)];
    return `${eyebrow('10 · Qualidade das respostas')}${h1('Consistência das respostas')}
      <div class="card"><h3>Dispersão por fator</h3>${E.strip(r.values, { h: 155 })}<p class="small">Cada círculo agrupa respostas com a mesma nota (o número indica quantas). A barra escura é a média do fator.</p></div>
      <div class="card mt-s"><h3>Evolução ao longo das 4 etapas</h3>${E.stepsLine(r.steps, { h: 155 })}<p class="small">Linhas estáveis indicam respostas coerentes do início ao fim.</p></div>
      <p class="mt-s small">O fator com respostas mais espalhadas é <b style="color:${COLORS[fMax]}">${INFO[fMax].nome}</b> (desvio de ${fmt(maxSd)}). ${maxSd > 1.8 ? 'Isso pode indicar que esse comportamento varia bastante conforme o contexto: vale explorar em que situações ele aparece mais.' : 'As respostas estão concentradas, o que indica um padrão consistente.'}</p>
      <h2 class="mt">Glossário</h2>
      <table class="kv sm">
        <tr><th>Fator</th><td>Cada uma das quatro dimensões: D, I, S e C.</td></tr>
        <tr><th>Intensidade</th><td>Alta (nota 4 ou mais) ou baixa (abaixo de 4).</td></tr>
        <tr><th>Predominante</th><td>O fator com a maior nota (em empate, vale a ordem D, I, S, C).</td></tr>
        <tr><th>Padrão</th><td>Resumo do perfil em uma ou duas letras. O 2º fator entra quando tem nota 4 ou mais e fica a menos de 20 pontos (de 100) do primeiro.</td></tr>
        <tr><th>Escala bipolar</th><td>Formato em que a pessoa se posiciona entre duas frases opostas, sem posição neutra.</td></tr>
      </table>
      <div class="note orange mt"><b>Limites e ética:</b> o DISC é uma autoavaliação de comportamento observável em um momento da vida. Não mede inteligência, competência, caráter, valores ou saúde mental e não deve ser usado isoladamente para contratar, promover ou desligar alguém. Use o resultado para conversas melhores, não para rótulos.</div>
      <p class="tiny mt">Metodologia baseada no modelo de William Moulton Marston (<i>The Emotions of Normal People</i>, 1928). Questionário, textos e nomes dos padrões próprios deste sistema.</p>`;
  }

  function build(p, r) {
    const bodies = [
      ['Sobre o relatório', pAbout(p, r)],
      ['Visão geral', pOverview(p, r)],
      ['Distribuição e mapa', pDistribution(p, r)],
      ['Intensidade e padrão', pIntensity(p, r)],
      ['Fatores D e I', pFactors(r, 'D', 'I', 0)],
      ['Fatores S e C', pFactors(r, 'S', 'C', 1)],
      ['Dia a dia', pDaily(p, r)],
      ['Comunicação e liderança', pComm(p, r)],
      ['Relações', pRelations(p, r)],
      ['Desenvolvimento', pPdi(p, r)],
      ['Consistência e glossário', pConsistency(p, r)]
    ];
    const total = bodies.length + 1;
    return cover(p, r) + bodies.map(([s, b], i) => page(i + 2, total, s, b, p)).join('');
  }

  async function makePdf(container, onProgress) {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
    const pages = container.querySelectorAll('.pg');
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    for (let i = 0; i < pages.length; i++) {
      onProgress && onProgress(i + 1, pages.length);
      const canvas = await html2canvas(pages[i], { scale: 1.8, backgroundColor: '#ffffff', useCORS: true, logging: false, windowWidth: 794 });
      const img = canvas.toDataURL('image/jpeg', 0.88);
      if (i > 0) pdf.addPage();
      pdf.addImage(img, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    }
    return pdf.output('blob');
  }

  async function savePdf(blob, filename) {
    // Dentro do Claude (artifact) o download passa pela capacidade "downloads"; fora dele, download normal.
    if (window.claude && typeof window.claude.use === 'function') {
      const dl = await window.claude.use('downloads');
      if (dl) { await dl.save({ filename, data: blob }); return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  return { build, makePdf, savePdf, esc };
})();
