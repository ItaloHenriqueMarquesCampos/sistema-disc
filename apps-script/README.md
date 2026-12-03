# Envio dos resultados para o Gmail

Cada teste concluído no site gera dois e-mails, os dois com o relatório em PDF anexado:

1. **Para o participante**, no e-mail que ele informou no início do teste.
2. **Para você**, guardado no marcador (pasta) **Testes DISC** do Gmail.

O envio é feito por um Google Apps Script que roda **na sua própria conta Google**. Seu endereço de e-mail não aparece no código do site; o site só conhece o endereço do script.

## Instalação (uma vez, cerca de 5 minutos)

1. Acesse https://script.google.com e clique em **Novo projeto**.
2. Apague o conteúdo do editor e cole todo o arquivo [`Code.gs`](Code.gs). Dê um nome ao projeto, por exemplo "Sistema DISC".
3. Clique em **Implantar → Nova implantação**.
   - Tipo: **App da Web**
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
4. Clique em **Implantar** e autorize o acesso ao Gmail quando o Google pedir. Se aparecer "O Google não verificou este app", clique em **Avançado → Acessar Sistema DISC (não seguro)**. O aviso aparece porque o script é seu e não passou por verificação pública.
5. Copie a **URL do app da Web** (termina em `/exec`).
6. Cole essa URL em [`js/config.js`](../js/config.js), no campo `endpoint`, e publique o site (branches `main` e `gh-pages`).

Para conferir se o script está no ar, abra a URL `/exec` no navegador. Deve aparecer `{"ok":true,...}`.

## Ajustes opcionais (no início do `Code.gs`)

| Constante | Padrão | O que faz |
|---|---|---|
| `MARCADOR` | `Testes DISC` | Nome da pasta no Gmail |
| `TIRAR_DA_CAIXA_DE_ENTRADA` | `false` | `true` guarda o e-mail só na pasta, sem aparecer na caixa de entrada |
| `LIMITE_PDF_MB` | `15` | Tamanho máximo aceito para o PDF |
| `ENVIAR_AO_PARTICIPANTE` | `true` | `false` desliga o envio do relatório ao participante |
| `LIMITE_POR_EMAIL_6H` | `3` | Máximo de relatórios enviados ao mesmo e-mail a cada 6 horas (evita uso abusivo) |

Depois de alterar o código, use **Implantar → Gerenciar implantações → Editar → Nova versão** para manter a mesma URL.

## O que chega no e-mail

**Participante:** assunto `Seu relatório DISC · Padrão`, saudação pelo primeiro nome, notas dos quatro fatores e o PDF anexado. O e-mail sai da sua conta Gmail com o nome "Sistema DISC".

**Você (pasta Testes DISC):**

- Assunto: `[DISC] Nome · Padrão · data e hora`
- Corpo: notas dos quatro fatores em barras e os dados preenchidos pela pessoa
- Anexo: relatório completo em PDF
- Uma linha dizendo se a cópia para o participante foi enviada
- "Responder" vai direto para o e-mail do participante

## Limites do Gmail

O Google Apps Script em contas Gmail gratuitas envia e-mails para até **100 destinatários por dia** (cerca de 100 testes por dia, contando a cópia para o participante). Contas Google Workspace têm limite maior. Se o limite for atingido, o resultado continua sendo registrado para você e o participante vê um aviso para baixar o PDF na própria tela.

## Privacidade

O e-mail do participante é obrigatório no início do teste. O formulário avisa, no aceite obrigatório, que ele receberá o relatório e que os dados e o resultado serão enviados ao responsável pela avaliação. Testes abertos com `?demo=1` nunca são enviados. Cada teste é enviado uma única vez; se o envio falhar, a pessoa vê um botão para tentar novamente.
