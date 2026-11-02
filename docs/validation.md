# Validação

## Regras, física e interface local

- 18 testes Node aprovados: rotas completas das seis pistas com física real, direção/força válidas, atrito, areia, bordas, muros, círculos/cantos, captura lenta/rápida, pontuação única, limite de tacadas, término, pausa/retomada, avanço, reposicionamento, restart e save/recordes.
- Circuito local completo pela UI com controles normais: 15 tacadas, par 17; cartão 1 / 2 / 2 / 1 / 5 / 4. Primeira pista com animação em tempo real; demais com Menos movimento, que executa os mesmos passos físicos imediatamente. Rotas foram calculadas no modelo, sem injetar estado na página. Isso não é uma avaliação humana da diversão/dificuldade ou prova de uma solução ótima.
- Arraste real disparou tacada, pausa durante movimento e retomada preservaram a tentativa. Setas, P, Escape e Espaço exercitados. Digitação decimal de força verificada sem perda da vírgula/ponto. Reposicionamento, limite de 12 e reinício exercitados no harness e nas regras.
- Dez verificações extras no harness local: save corrompido/WebGL, tacada real com redução de movimento, resultado sem duplicação, custo de reposicionamento, derrota por limite, novo circuito, recorde de pista preservado, blur durante movimento, pausa estável e cancelamento de animação antiga após reinício. Blur foi disparado por Event no harness; não alegar troca física de aba como prova. Harness fica fora do export.
- Viewport 390 × 844: largura útil 375 px, canvas 365 × 227 px, sem overflow horizontal. Arraste após resize e teclado funcionaram; botão Tacar com 48 px de altura. Corrigido o estilo fixo aplicado por autoDensity do Pixi. Override temporário restaurado. Evidência `mobile-gameplay.png`.
- A inicialização com CSP exigiu o adaptador oficial do PixiJS. Importado o módulo compatível, sem permitir avaliação dinâmica na política. Mensagem de falha/repetição disponível quando o renderizador não abre.
- Som, movimento reduzido e recordes persistiram após reload; manual abriu/fechou. Doze tacadas reais de força mínima, via botão normal, terminaram em derrota com contador 12/12; não apenas reposicionamentos simulados. Som ativado por gesto, sem análise auditiva humana.

## Segurança e publicação

Build TypeScript/Vite concluído; `npm audit` sem achados. Somente export `dist/` será servido; sem testes/docs/TS/ambientes/`.git`. Arte/fontes não pedem rede externa. Licenças de todas as dependências de produção preservadas. Nenhuma chave, conta de jogador, backend, API de consumo, dados pessoais de demonstração ou trial.

GitHub Pages de repositório público disponível no plano gratuito, conforme https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages. Sem cartão/faturamento contratado. Verificação final de staged/histórico/build/clone remoto, autoria, deploy e campanha pública registrada antes da entrega.

## Limites

WebGL obrigatório. Sem telefone físico, Safari, gamepad, análise auditiva humana ou auditoria completa de leitor de tela. Canvas tem controles e status em DOM, mas não prometemos acessibilidade integral da partida. Sem garantia offline, recorde online confiável, FPS universal ou ausência absoluta de vulnerabilidades. A tentativa não é salva ao recarregar. Erros de extensões do navegador são separados dos erros do jogo.
