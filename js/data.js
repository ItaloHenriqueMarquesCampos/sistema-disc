/* Conteúdo da metodologia DISC: fatores, questionário, padrões e textos do relatório. */
window.DISC = (function () {
  const FACTORS = ['D', 'I', 'S', 'C'];

  const COLORS = {
    D: '#E07A1F', I: '#1F5FE0', S: '#12A574', C: '#14284B',
    Dsoft: '#FDF1E4', Isoft: '#E8EFFD', Ssoft: '#E4F6EF', Csoft: '#E6E9F0'
  };

  const INFO = {
    D: {
      nome: 'Dominância', verbo: 'Problemas e desafios',
      pergunta: 'Como você lida com problemas, desafios e decisões.',
      eixo: 'ativo · tarefas',
      altaAdj: ['Decidido', 'Direto', 'Competitivo', 'Ousado', 'Independente', 'Exigente'],
      baixaAdj: ['Cooperativo', 'Cordial', 'Ponderado', 'Conciliador', 'Tolerante', 'Gentil'],
      alta: {
        resumo: 'Você tende a ser objetivo, rápido e movido por resultados. Gosta de desafios, decide com firmeza e assume a frente quando falta direção.',
        forcas: 'Toma decisões difíceis, assume responsabilidades, mantém o foco no resultado e age bem em momentos de crise.',
        atencao: 'Pode soar ríspido, correr riscos demais, centralizar decisões e ter pouca paciência com detalhes.',
        rende: 'Liderança, metas comerciais, negociação, projetos novos ou em virada, empreendedorismo.'
      },
      baixa: {
        resumo: 'Você tende a ser cooperativo, cordial e conciliador. Prefere decidir em conjunto e evita confrontos que não são necessários.',
        forcas: 'Trabalha bem em equipe, evita desgastes, segue bem as orientações e ajuda a criar um clima tranquilo.',
        atencao: 'Pode ter dificuldade em discordar, demorar a decidir, evitar se expor e aceitar mais do que deveria.',
        rende: 'Equipes colaborativas, funções de apoio, metas de longo prazo e lideranças que dão direção clara.'
      },
      motiva: 'Desafios, metas ousadas, autonomia para decidir e reconhecimento pelos resultados.',
      evita: 'Perder o controle da situação ou ser passado para trás.',
      pressao: 'Fica impaciente, impõe a própria opinião e pode atropelar o ritmo dos outros.',
      ambiente: 'Metas claras e desafiadoras, liberdade para agir, pouca burocracia e espaço para liderar.',
      crescer: 'Ouvir antes de decidir, explicar o porquê das decisões e reconhecer o esforço da equipe.',
      conversar: 'Seja direto e breve, traga opções e deixe a decisão com a pessoa. Fale de resultados, não de detalhes.',
      decidir: 'Prefere decidir rápido, mesmo com algum risco, a esperar todas as informações.',
      planejar: 'Segue o instinto e muda o plano se enxergar uma oportunidade melhor.',
      conflito: 'Encara a questão de frente; precisa sentir que a solução traz um ganho real.',
      lideranca: ['Liderança pela direção', 'Define metas, decide rápido e cobra resultado. Cresce quando ouve mais e reconhece o esforço da equipe.'],
      conflitoSaudavel: 'Encara o problema, defende o que acredita e fala abertamente sobre o que precisa mudar.',
      conflitoRisco: 'Insiste, impõe a opinião, responde no mesmo tom e diz coisas de que se arrepende.',
      competencias: 'Escuta ativa, paciência, reconhecimento e delegação com acompanhamento.',
      pratica: 'Em cada reunião, ouvir todas as opiniões antes de dar a sua.',
      feedback: 'Vá ao ponto, ligue o feedback a resultados e combine o que muda.',
      evitar: 'Rodeios, excesso de detalhes, indecisão e tirar a autonomia sem explicar.',
      entrevista: 'Uma vez em que precisou esperar a decisão de outras pessoas · quando mudou de ideia depois de ouvir a equipe.'
    },
    I: {
      nome: 'Influência', verbo: 'Pessoas e influência',
      pergunta: 'Como você lida com pessoas e procura influenciar o ambiente.',
      eixo: 'ativo · pessoas',
      altaAdj: ['Comunicativo', 'Otimista', 'Persuasivo', 'Sociável', 'Animado', 'Expressivo'],
      baixaAdj: ['Reservado', 'Discreto', 'Objetivo', 'Concentrado', 'Observador', 'Sóbrio'],
      alta: {
        resumo: 'Você tende a ser comunicativo, otimista e sociável. Cria relacionamentos com facilidade, anima o grupo e convence pelo entusiasmo.',
        forcas: 'Cria e mantém redes de contato, motiva o grupo, negocia com leveza e traz ideias novas.',
        atencao: 'Pode falar mais do que ouvir, se dispersar, ser otimista demais com prazos e evitar tarefas solitárias.',
        rende: 'Vendas e relacionamento, comunicação, marketing, eventos, treinamento e funções com público.'
      },
      baixa: {
        resumo: 'Você tende a ser reservado, objetivo e concentrado. Ouve mais do que fala e prefere que o trabalho fale por você.',
        forcas: 'Ouve com atenção, pensa antes de falar, mantém o foco na tarefa e trabalha bem com autonomia.',
        atencao: 'Pode parecer distante, ficar isolado, deixar a própria contribuição pouco visível e evitar se promover.',
        rende: 'Trabalho técnico e individual, ambientes silenciosos, análise e produção.'
      },
      motiva: 'Reconhecimento público, trabalho em grupo, novidades e liberdade para se expressar.',
      evita: 'Rejeição, desaprovação ou perda de prestígio no grupo.',
      pressao: 'Pode se dispersar, prometer mais do que consegue entregar e deixar detalhes para trás.',
      ambiente: 'Contato com pessoas, clima animado, trabalho em equipe, variedade e reconhecimento frequente.',
      crescer: 'Planejar o tempo, registrar compromissos, terminar o que começou e apoiar ideias com dados.',
      conversar: 'Seja caloroso, abra espaço para conversa, mostre a visão geral e confirme os combinados por escrito.',
      decidir: 'Decide com confiança, muitas vezes pelo que será mais bem recebido pelas pessoas.',
      planejar: 'Gosta de idealizar e lançar; o acompanhamento detalhado costuma ser o desafio.',
      conflito: 'Evita ofender e procura reaproximar as pessoas, às vezes adiando a conversa difícil.',
      lideranca: ['Liderança pela inspiração', 'Engaja, motiva e cria clima positivo. Cresce quando acompanha prazos e dá feedback realista.'],
      conflitoSaudavel: 'Fala dos sentimentos, busca reaproximação e usa o humor para aliviar a tensão.',
      conflitoRisco: 'Dramatiza, comenta o assunto com terceiros e reage de forma impulsiva.',
      competencias: 'Gestão do tempo, foco, cumprimento de prazos e objetividade.',
      pratica: 'Fechar o dia anotando os compromissos assumidos e as datas.',
      feedback: 'Comece pelo que funcionou, seja específico e registre os combinados.',
      evitar: 'Frieza, críticas em público, excesso de detalhes técnicos e conversas sem espaço para ideias.',
      entrevista: 'Como organizou um trabalho longo e detalhado até o fim · uma promessa que ficou difícil de cumprir.'
    },
    S: {
      nome: 'Estabilidade', verbo: 'Ritmo e mudanças',
      pergunta: 'Como você lida com mudanças e com o ritmo do trabalho.',
      eixo: 'ponderado · pessoas',
      altaAdj: ['Paciente', 'Leal', 'Calmo', 'Constante', 'Prestativo', 'Bom ouvinte'],
      baixaAdj: ['Ágil', 'Inquieto', 'Dinâmico', 'Multitarefa', 'Flexível', 'Impaciente'],
      alta: {
        resumo: 'Você tende a ser paciente, leal e constante. Prefere rotinas claras, coopera com a equipe e mantém a calma quando o ambiente fica agitado.',
        forcas: 'Transmite confiança, mantém a calma sob tensão, dá continuidade aos processos e apoia os colegas.',
        atencao: 'Pode resistir a mudanças, demorar a decidir, evitar conflitos necessários e se sobrecarregar para ajudar.',
        rende: 'Atendimento e suporte, operações e processos contínuos, funções de longo prazo.'
      },
      baixa: {
        resumo: 'Você tende a ser ágil, dinâmico e inquieto. Gosta de variedade, responde rápido e se adapta bem a mudanças.',
        forcas: 'Responde rápido, se adapta a mudanças, lida bem com várias tarefas ao mesmo tempo e tem senso de urgência.',
        atencao: 'Pode agir por impulso, deixar tarefas pela metade, se irritar com ritmos lentos e ficar ansioso.',
        rende: 'Ambientes dinâmicos, funções variadas, projetos curtos e trabalhos que valorizam rapidez.'
      },
      motiva: 'Segurança, rotinas previsíveis, reconhecimento sincero e relações de confiança.',
      evita: 'Mudanças bruscas, ambientes instáveis e perder a segurança conquistada.',
      pressao: 'Pode resistir a mudanças, guardar o desconforto e demorar a se posicionar.',
      ambiente: 'Rotina organizada, equipe estável, papéis bem definidos e mudanças planejadas com antecedência.',
      crescer: 'Aceitar mudanças com mais leveza, dizer o que pensa e decidir mais rápido quando preciso.',
      conversar: 'Seja paciente e gentil, explique as mudanças com antecedência e o motivo delas, e dê tempo para adaptação.',
      decidir: 'Prefere tempo para pensar e ouvir quem será afetado; evita decisões no calor do momento.',
      planejar: 'Valoriza o passo a passo e a continuidade; mudanças de rota pedem explicação.',
      conflito: 'Busca acalmar o ambiente e ceder; pode guardar o incômodo por muito tempo.',
      lideranca: ['Liderança pelo apoio', 'Cuida das pessoas, dá estabilidade e constrói confiança. Cresce quando enfrenta conflitos e conduz mudanças.'],
      conflitoSaudavel: 'Escuta o outro lado, demonstra empatia e incentiva a calma.',
      conflitoRisco: 'Cede para evitar tensão, não fala das próprias necessidades e guarda mágoa.',
      competencias: 'Adaptação a mudanças, assertividade e tomada de decisão.',
      pratica: 'Expressar uma discordância por semana, com respeito e clareza.',
      feedback: 'Escolha um ambiente reservado, mostre apoio e proponha passos graduais.',
      evitar: 'Mudanças de última hora, pressão para respostas imediatas e confrontos bruscos.',
      entrevista: 'Uma mudança grande no trabalho e como se adaptou · uma vez em que precisou discordar de alguém.'
    },
    C: {
      nome: 'Conformidade', verbo: 'Regras e qualidade',
      pergunta: 'Como você lida com regras, procedimentos e qualidade.',
      eixo: 'ponderado · tarefas',
      altaAdj: ['Analítico', 'Organizado', 'Detalhista', 'Preciso', 'Metódico', 'Criterioso'],
      baixaAdj: ['Independente', 'Flexível', 'Criativo', 'Intuitivo', 'Informal', 'Versátil'],
      alta: {
        resumo: 'Você tende a ser analítico, organizado e criterioso. Gosta de fazer certo, segue padrões e cuida dos detalhes.',
        forcas: 'Entrega com qualidade, encontra falhas que outros não veem, cria e segue processos e decide com base em dados.',
        atencao: 'Pode ser perfeccionista, demorar a concluir, ser inflexível e ter dificuldade em delegar.',
        rende: 'Finanças, dados, controle, qualidade, auditoria, engenharia, funções técnicas e reguladas.'
      },
      baixa: {
        resumo: 'Você tende a ser independente, flexível e criativo. Improvisa bem e não se prende a regras.',
        forcas: 'Improvisa bem, enxerga o quadro geral, resolve sem depender de regras e lida bem com o novo.',
        atencao: 'Pode deixar detalhes passarem, ignorar procedimentos, agir sem medir riscos e ter dificuldade para concluir.',
        rende: 'Ambientes pouco burocráticos, funções criativas, vendas e abertura de mercado.'
      },
      motiva: 'Padrões claros, tempo para analisar, informação de qualidade e trabalho bem feito.',
      evita: 'Errar, ser criticado pelo trabalho ou agir sem informação suficiente.',
      pressao: 'Pode se prender a detalhes, ficar crítico demais e demorar para concluir.',
      ambiente: 'Processos definidos, metas mensuráveis, autonomia técnica e tempo para fazer bem feito.',
      crescer: 'Aceitar o “bom o suficiente” quando o prazo pede, delegar e compartilhar análises com mais leveza.',
      conversar: 'Traga fatos e dados, seja preciso, dê tempo para a análise e evite pressão sem justificativa.',
      decidir: 'Reúne informações, compara alternativas e só decide quando se sente seguro com os dados.',
      planejar: 'Detalha etapas, riscos e critérios de qualidade antes de começar.',
      conflito: 'Argumenta com lógica e fatos; evita situações muito emocionais.',
      lideranca: ['Liderança pela competência', 'Organiza processos, garante qualidade e decide com dados. Cresce quando delega e flexibiliza padrões.'],
      conflitoSaudavel: 'Foca em lógica e objetividade, propõe critérios e soluções verificáveis.',
      conflitoRisco: 'Evita o tema emocional, se fecha ou “ataca” com fatos e detalhes.',
      competencias: 'Flexibilidade, agilidade, delegação e comunicação simples.',
      pratica: 'Entregar uma tarefa no “bom o suficiente” combinado, sem revisões extras.',
      feedback: 'Baseie-se em evidências, seja concreto e evite generalizações.',
      evitar: 'Pressão sem justificativa, informações imprecisas, mudanças sem explicação e emoção no lugar de fatos.',
      entrevista: 'Um prazo que não permitia fazer tudo perfeito · uma situação sem regra clara.'
    }
  };

  /* Questionário bipolar: cada linha tem uma frase de baixa e uma de alta intensidade do fator.
     inv = true -> a frase de alta intensidade aparece à esquerda. */
  const RAW = {
    D: [
      ['Prefiro que outra pessoa conduza a decisão.', 'Prefiro assumir a frente e decidir.'],
      ['Evito confrontos, mesmo quando discordo.', 'Digo abertamente quando discordo.'],
      ['Gosto de metas confortáveis e realistas.', 'Gosto de metas ousadas e desafiadoras.'],
      ['Antes de agir, busco o consenso do grupo.', 'Ajo rapidamente quando vejo o caminho.'],
      ['Competir não me motiva muito.', 'Competir me motiva a dar o meu melhor.'],
      ['Aceito bem quando outros definem as prioridades.', 'Prefiro ter autonomia para definir as prioridades.'],
      ['Diante de um risco, prefiro recuar.', 'Diante de um risco, prefiro arriscar para ganhar.'],
      ['Prefiro sugerir com delicadeza.', 'Prefiro ser direto e ir ao ponto.'],
      ['Quando surge um obstáculo, espero orientação.', 'Quando surge um obstáculo, enfrento de imediato.'],
      ['Me sinto bem apoiando a liderança de alguém.', 'Me sinto bem quando estou no comando.']
    ],
    I: [
      ['Prefiro trabalhar em silêncio e concentrado.', 'Prefiro trabalhar conversando com pessoas.'],
      ['Em eventos, falo com poucas pessoas que já conheço.', 'Em eventos, faço novos contatos com facilidade.'],
      ['Convenço os outros com fatos e números.', 'Convenço os outros com entusiasmo e histórias.'],
      ['Prefiro que meu trabalho fale por mim.', 'Gosto de apresentar e divulgar o que faço.'],
      ['Expresso pouco as minhas emoções.', 'Expresso minhas emoções com facilidade.'],
      ['Um reconhecimento discreto já me basta.', 'Reconhecimento público me motiva muito.'],
      ['Diante de uma novidade, vejo primeiro os riscos.', 'Diante de uma novidade, vejo primeiro as possibilidades.'],
      ['Prefiro ouvir mais do que falar.', 'Prefiro falar e animar a conversa.'],
      ['Prefiro tarefas individuais.', 'Prefiro tarefas em grupo.'],
      ['As pessoas me veem como alguém reservado.', 'As pessoas me veem como alguém animado e espontâneo.']
    ],
    S: [
      ['Gosto de alternar entre várias tarefas ao longo do dia.', 'Gosto de concluir uma tarefa antes de começar outra.'],
      ['Mudanças repentinas me animam.', 'Prefiro mudanças planejadas com antecedência.'],
      ['Trabalho melhor com urgência e pressão de tempo.', 'Trabalho melhor em ritmo constante e previsível.'],
      ['Fico impaciente quando as coisas demoram.', 'Tenho paciência quando as coisas demoram.'],
      ['Prefiro ambientes dinâmicos e imprevisíveis.', 'Prefiro ambientes estáveis e harmoniosos.'],
      ['Costumo decidir no calor do momento.', 'Prefiro pensar com calma antes de decidir.'],
      ['Rotinas me cansam.', 'Rotinas me dão segurança.'],
      ['Gosto de conhecer muita gente rapidamente.', 'Prefiro relações longas e de confiança.'],
      ['Costumo trocar de projeto com frequência.', 'Costumo permanecer muito tempo no mesmo projeto.'],
      ['Em momentos agitados, também fico agitado.', 'Em momentos agitados, mantenho a calma.']
    ],
    C: [
      ['Prefiro improvisar.', 'Prefiro seguir um método definido.'],
      ['Detalhes me cansam; foco no quadro geral.', 'Presto atenção a cada detalhe.'],
      ['Costumo decidir pela intuição.', 'Costumo decidir com base em dados e análises.'],
      ['Regras podem ser flexibilizadas quando atrapalham.', 'Regras existem para ser seguidas.'],
      ['Entrego rápido, mesmo que não fique perfeito.', 'Prefiro demorar mais e entregar com qualidade.'],
      ['Gosto de instruções gerais e liberdade.', 'Gosto de instruções claras e completas.'],
      ['Raramente reviso o trabalho antes de entregar.', 'Sempre reviso o trabalho antes de entregar.'],
      ['Organização não é a minha prioridade.', 'Mantenho tudo organizado e documentado.'],
      ['Aceito as explicações sem questionar muito.', 'Questiono até entender o porquê.'],
      ['Errar faz parte e não me preocupa muito.', 'Me preocupo muito em não cometer erros.']
    ]
  };

  // Intercala os fatores (D, I, S, C, D, I...) e alterna o lado da frase de alta intensidade.
  const QUESTIONS = [];
  for (let i = 0; i < 10; i++) {
    FACTORS.forEach((f, fi) => {
      const [baixa, alta] = RAW[f][i];
      const inv = (i + fi) % 2 === 1;
      QUESTIONS.push({ id: QUESTIONS.length, f, inv, esquerda: inv ? alta : baixa, direita: inv ? baixa : alta });
    });
  }

  const POS_VALUES = [1, 2, 3, 5, 6, 7]; // posições da esquerda para a direita
  const POS_LABELS = ['Muito', 'Bastante', 'Um pouco', 'Um pouco', 'Bastante', 'Muito'];

  const PATTERNS = {
    D: ['Impulsionador', 'Movido por desafios e resultados. Decide rápido, assume a frente e gosta de conduzir as situações com autonomia.'],
    I: ['Articulador', 'Conecta pessoas, anima o ambiente e convence pelo entusiasmo e pela facilidade de conversar.'],
    S: ['Sustentador', 'Constante e cooperativo. Dá segurança à equipe e mantém o trabalho em ordem com paciência.'],
    C: ['Investigador', 'Criterioso e organizado. Busca a forma certa de fazer e cuida da qualidade em cada detalhe.'],
    DI: ['Pioneiro', 'Une a vontade de vencer com a capacidade de mobilizar pessoas. Abre caminhos e leva o grupo junto.'],
    ID: ['Catalisador', 'Inspira e persuade com energia. Usa os relacionamentos para fazer as coisas acontecerem rapidamente.'],
    DS: ['Tenaz', 'Busca resultados com determinação e constância. Não desiste fácil e sustenta o esforço até o fim.'],
    SD: ['Âncora de resultados', 'Trabalha com calma e firmeza. Cumpre o que promete e assume a frente quando a equipe precisa.'],
    DC: ['Arquiteto de resultados', 'Combina decisão com análise. Define metas exigentes e busca o melhor caminho para alcançá-las.'],
    CD: ['Engenheiro de soluções', 'Analisa a fundo e age com firmeza. Resolve problemas complexos com lógica e padrões elevados.'],
    IS: ['Agregador', 'Acolhe as pessoas e cria harmonia. Comunica com calor humano e ajuda o grupo a se entender.'],
    SI: ['Parceiro', 'Prestativo e simpático. Constrói relações de confiança e está sempre disposto a ajudar.'],
    IC: ['Conselheiro', 'Comunica bem ideias bem fundamentadas. Equilibra entusiasmo com cuidado na forma de apresentar.'],
    CI: ['Didático', 'Analisa com critério e apresenta as conclusões com clareza. Convence com argumentos sólidos.'],
    SC: ['Metódico', 'Paciente e cuidadoso. Domina processos e entrega com constância e qualidade.'],
    CS: ['Curador de processos', 'Organizado e estável. Protege os padrões e garante que o trabalho seja feito do jeito certo.']
  };

  const PAIRS = {
    DI: 'Compartilham ritmo rápido e gosto por mudança. O D acrescenta foco em resultado; o I, leveza e engajamento.',
    DS: 'Ritmos opostos. O D precisa desacelerar e explicar; o S, dizer com clareza o que pensa.',
    DC: 'Ambos focam a tarefa; o D quer rapidez e o C, precisão. Combinem prazo e padrão de qualidade antes.',
    IS: 'Ambos valorizam pessoas. O I precisa ouvir mais; o S ganha energia com o entusiasmo do I.',
    IC: 'Os mais diferentes. O I deve trazer dados e conter a emoção; o C, ter paciência com a conversa. Juntos, se completam.',
    SC: 'Ritmo semelhante e gosto por ordem. Atenção para não adiar decisões ou mudanças necessárias.',
    DD: 'Dois estilos fortes e rápidos. Dividam claramente as responsabilidades para evitar disputa de comando.',
    II: 'Muita energia e ideias. Definam quem acompanha prazos e registra os combinados.',
    SS: 'Clima harmonioso e confiável. Cuidado para não evitar conversas difíceis e mudanças.',
    CC: 'Alta qualidade técnica. Definam o “bom o suficiente” e um prazo limite para análises.'
  };

  const OBJETIVOS = ['Autoconhecimento', 'Processo seletivo', 'Desenvolvimento profissional (PDI)', 'Mapeamento de equipe', 'Mentoria / coaching', 'Outro'];
  const NIVEIS = ['Estágio / trainee', 'Assistente / auxiliar', 'Analista / técnico', 'Especialista', 'Coordenação / supervisão', 'Gerência', 'Diretoria / sócio', 'Autônomo / empreendedor', 'Estudante', 'Outro'];

  return { FACTORS, COLORS, INFO, QUESTIONS, POS_VALUES, POS_LABELS, PATTERNS, PAIRS, OBJETIVOS, NIVEIS };
})();
