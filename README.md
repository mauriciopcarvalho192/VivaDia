# VivaDia: protótipo navegável (HTML + CSS + JavaScript)

## Como abrir no VS Code
1. Extraia o .zip e abra a pasta no VS Code (Arquivo > Abrir Pasta).
2. Instale a extensão **Live Server**, clique com o botão direito em `index.html` e escolha **Open with Live Server**. Também funciona abrir o `index.html` direto no navegador.
3. Para testar no celular, use o endereço do Live Server na mesma rede Wi-Fi.

A fonte Atkinson Hyperlegible é carregada do Google Fonts (precisa de internet); sem internet, o navegador usa Roboto ou a fonte do sistema.

## Arquivos
- `index.html`: telas (Home, Medicamentos, Alimentação, Exercícios, Atividades da Mente e Jogo da memória).
- `style.css`: identidade visual do Figma (cores por área, textos de 18 a 28 px, botões de 56 a 64 px).
- `app.js`: dados de exemplo, navegação, registros, validações, "Desfazer" e jogo da memória.

## Roteiro de demonstração (cenário da manhã)
1. Home: o cartão "Agora" mostra a Losartana. Toque em **Já tomei** e veja o cartão virar "Registrado", com **Desfazer** e o próximo item.
2. **Medicamentos**: "Próximo" em texto, botão cheio só na dose da vez. Toque em **Já tomei** na dose das 20:00 (aviso "Ainda não é o horário") e em **Registrar de novo** no Omeprazol (aviso de duplicidade).
3. **Alimentação** e **Exercícios**: mesma lógica de registro, confirmação e desfazer.
4. **Cadastro**: em Medicamentos, Alimentação e Exercícios, o botão **+ Novo...** abre o formulário (nome, horário e detalhes, com validações). O item entra na lista na ordem do horário. Em cada cartão, **Remover** pede confirmação e permite desfazer.
5. **Atividades da Mente**: jogue o jogo da memória; ao terminar, a atividade é registrada na Home.
6. **Reiniciar demonstração** (rodapé da Home) volta tudo ao estado inicial.

## Observações
- Os horários previstos usam um relógio simulado (começa às 08:00, só para os lembretes); o horário **registrado** é a hora real. Os dados são fixos, apenas para demonstração.
- Os ícones são emojis, para manter o projeto sem arquivos de imagem.
- Os estados não são salvos: recarregar a página reinicia tudo.

## Ajustes feitos a partir da pesquisa
- **Lembretes simulados:** quando o horário de um item chega, aparece um aviso com "Já tomei/Já comi/Já fiz" e "Lembrar depois". Na Home, **Simular: ir ao próximo horário** avança o relógio para o próximo item (use na demonstração).
- **Completar a palavra:** nova atividade de leitura e linguagem em Atividades da Mente.
- **Listas mais enxutas:** o botão "Remover" só aparece depois de tocar em **Editar lista**.
- **Ajuda mais clara:** a Home explica o que o botão faz, e o aviso permite "Chamar um familiar" (simulado).

## Correções feitas a partir dos testes
- **Horário real:** o horário mostrado em "Tomado/Feito às" agora é a hora em que a pessoa tocou no botão.
- **Desfazer permanente:** todo cartão já registrado (inclusive nas atividades da mente) tem o botão **Desfazer**, ao lado de "Registrar de novo".
- **Campos obrigatórios:** os formulários indicam "obrigatório" ou "opcional" em cada campo.
- **Som no lembrete:** o aviso toca dois bipes curtos (o navegador libera o som depois do primeiro toque na tela) e vibra no celular.
