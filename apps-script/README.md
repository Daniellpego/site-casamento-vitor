# Confirmações de presença numa planilha do Google (opcional)

Por padrão o formulário de RSVP abre o WhatsApp com a mensagem pronta. Se os noivos
preferirem ver todas as respostas organizadas numa planilha, siga os passos abaixo.

1. Crie uma planilha nova no Google Sheets (ex.: "RSVP Casamento Laís & Vitor").
2. No menu, vá em **Extensões > Apps Script**.
3. Apague o conteúdo do editor e cole o conteúdo do arquivo `Code.gs` desta pasta. Salve.
4. Clique em **Implantar > Nova implantação**.
   - Tipo: **App da Web**
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
5. Autorize o acesso quando o Google pedir.
6. Copie a **URL do app da Web** (termina em `/exec`).
7. Cole essa URL em `js/config.js`, no campo `rsvp.planilhaEndpoint`.

Pronto. Cada confirmação vira uma linha na aba **Confirmações**, com data, nome,
telefone, se vai ou não e a mensagem para os noivos.
