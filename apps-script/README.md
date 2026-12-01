# Envio dos resultados para o Gmail

Cada teste concluído no site é enviado para o seu e-mail, com o relatório em PDF anexado, e guardado no marcador (pasta) **Testes DISC** do Gmail.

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

Depois de alterar o código, use **Implantar → Gerenciar implantações → Editar → Nova versão** para manter a mesma URL.

## O que chega no e-mail

- Assunto: `[DISC] Nome · Padrão · data e hora`
- Corpo: notas dos quatro fatores em barras e os dados preenchidos pela pessoa
- Anexo: relatório completo em PDF
- "Responder" vai direto para o e-mail informado pelo participante (quando preenchido)

## Privacidade

O formulário avisa o participante, no aceite obrigatório, que os dados e o resultado serão enviados ao responsável pela avaliação. Testes abertos com `?demo=1` nunca são enviados. Cada teste é enviado uma única vez; se o envio falhar, a pessoa vê um botão para tentar novamente.
