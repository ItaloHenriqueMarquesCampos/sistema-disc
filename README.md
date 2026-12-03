# Sistema DISC

🔗 **Acesse online:** https://italohenriquemarquescampos.github.io/sistema-disc/

Sistema web de avaliação comportamental pela metodologia **DISC** (Dominância, Influência, Estabilidade e Conformidade). A pessoa preenche seus dados, responde ao questionário e, ao final, vê o resultado em gráficos e baixa um relatório completo em **PDF**.

O processamento acontece **no navegador**, e o progresso fica salvo no `localStorage` para a pessoa poder continuar de onde parou. Ao concluir, a pessoa recebe o relatório em PDF no e-mail que informou no início, e o resultado (resumo + PDF) também vai para o e-mail do responsável, guardado na pasta **Testes DISC** do Gmail, por meio de um Google Apps Script na conta dele. Veja [`apps-script/README.md`](apps-script/README.md).

## Como funciona

1. **Seus dados:** nome, e-mail (obrigatório, para receber o relatório), cargo, área, empresa, nível, tempo de experiência e objetivo da avaliação.
2. **Questionário:** 40 linhas (10 por fator) em 4 partes. Cada linha traz duas frases opostas e seis posições, sem posição neutra. As frases de maior intensidade alternam de lado.
3. **Resultado:** gráfico de colunas, radar, rosca, barra de distribuição, mapa dos estilos (quadrantes), eixos de ritmo e foco, ranking de 0 a 100, matriz dos 16 padrões, dispersão das respostas e evolução por etapa.
4. **Relatório em PDF (12 páginas):** capa, sumário e dados, visão geral, distribuição e mapa, intensidade e padrão, os quatro fatores, dia a dia, comunicação e liderança, relação com outros estilos, plano de desenvolvimento de 90 dias, consistência das respostas e glossário.

Veja um exemplo em [`exemplo-relatorio.pdf`](exemplo-relatorio.pdf). Para ver um resultado de demonstração sem responder, abra o site com `?demo=1` no fim do endereço.

## Cálculo

- Cada posição vale 1, 2, 3, 5, 6 ou 7 no fator da linha.
- A nota do fator é a média das suas 10 linhas (1 a 7). De 4 para cima, a intensidade é **alta**; abaixo de 4, **baixa**.
- O fator com a maior nota é o **predominante** (empate: ordem D, I, S, C).
- O **padrão** leva a segunda letra quando o 2º fator tem nota 4 ou mais e fica a menos de 20 pontos (de 100) do primeiro.

## Tecnologias

- HTML, CSS e JavaScript puros (sem framework e sem etapa de build)
- Gráficos em SVG desenhados pelo próprio sistema
- [html2canvas](https://html2canvas.hertzen.com/) + [jsPDF](https://github.com/parallax/jsPDF) para gerar o PDF no navegador (incluídos em `vendor/`)
- [Google Apps Script](https://developers.google.com/apps-script) para receber os resultados e salvá-los no Gmail (opcional: com `endpoint` vazio em `js/config.js`, nada é enviado)

## Como executar localmente

```bash
python3 -m http.server 8000
```

Acesse `http://localhost:8000`.

## Estrutura

```
index.html        página única da aplicação
css/app.css       estilos da interface
css/report.css    layout A4 do relatório em PDF
js/data.js        fatores, perguntas, padrões e textos
js/charts.js      cálculo do perfil e gráficos SVG
js/report.js      montagem das páginas e geração do PDF
js/app.js         fluxo: início → dados → questionário → resultado → envio
js/config.js      URL do receptor (Google Apps Script)
apps-script/      script que salva cada teste no Gmail, com instruções
vendor/           html2canvas e jsPDF
```

## Deploy (GitHub Pages)

O site publicado é servido pela branch `gh-pages` deste repositório. Como não há build, o conteúdo da branch é o mesmo da `main`. Para atualizar o site após novas mudanças:

```bash
git checkout gh-pages
git merge main
git push origin gh-pages
git checkout main
```

## Aviso

O DISC é uma autoavaliação de comportamento observável. Não mede inteligência, competência, caráter ou saúde mental e não deve ser usado isoladamente para decisões sobre pessoas. Metodologia baseada no modelo de William Moulton Marston (*The Emotions of Normal People*, 1928); questionário, textos e nomes dos padrões são próprios deste sistema.
