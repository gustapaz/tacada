# Tacada

**Pequenos desvios, grandes jogadas.**

[Jogar gratuitamente](https://gustapaz.github.io/tacada/)

Minigolfe de precisão em seis quadras abstratas. Mire, dose a força e encontre uma rota entre muros, areia e pilares. Circuito completo com cartão de tacadas, vitória/derrota e recordes locais. Sem conta ou backend.

![Quadra final na demonstração publicada](docs/public-gameplay.png)

## Como jogar

- Puxe a partir da bola na direção contrária à tacada e solte. A linha pontilhada indica apenas a direção inicial, sem prever rebotes.
- Alternativa: ajuste direção e força e clique em **Tacar**. Direção: 0° direita, 90° baixo, 180° esquerda, 270° cima.
- Com o campo focado, setas esquerda/direita ajustam direção em 2°; cima/baixo ajustam força em 2%; Espaço dispara. P pausa e Escape retoma/fecha ajuda.
- Muros/pilares rebatem e areia freia mais. Para entrar no copo, a bola precisa chegar perto com velocidade baixa.
- Até 12 tacadas por pista. A última ainda pode vencer; parar fora do copo após ela perde o circuito. Seis pistas completas vencem. Par total: 17.
- **Reposicionar +1** volta ao início da pista e consome uma tacada. **Reiniciar circuito** volta à pista 1 e mantém recordes.
- Som opcional, desligado inicialmente. **Menos movimento** resolve imediatamente a mesma física por passos fixos, sem animação; regras e placar não mudam. Preferência de movimento reduzido do sistema também é respeitada ao disparar.

## Tecnologia

**PixiJS 8.22 + TypeScript 7 + Vite 8**, sem framework de UI. Gráficos vetoriais procedurais em WebGL e controles DOM. Modelo independente de colisão/atrito, passo fixo de 1/120 s, velocidade máxima 600 unidades/s, atraso de frame limitado e loop parado quando a bola está ociosa. Áudio procedural via Web Audio.

Requer Node 24:

```sh
npm ci
npm test
npm run build
npm run preview
```

Abra `http://127.0.0.1:4181/`. Para desenvolver: `npm run dev`. Build verifica tipos, gera avisos de licença e exporta somente `dist/`, com caminhos relativos compatíveis com `/tacada/`. `tests/route.ts` demonstra rotas determinísticas no modelo, sem fazer parte do site. Harness local: com `npm run dev`, abra `/tests/browser.html` (excluído do build).

## Privacidade, custos e limites

Recordes por pista/circuito e preferências ficam no `localStorage`. Save inválido é descartado; falha de armazenamento não impede jogar. A tentativa atual não persiste ao recarregar. Recordes são locais e modificáveis pelo usuário; sem placar global/contas/telemetria/compras. Não há garantia de cache offline. GitHub Pages mantém seus próprios logs de acesso.

Demonstração estática de repositório público no [GitHub Pages gratuito](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), sem cadastrar cartão, ativar faturamento ou aderir a trial. Sem APIs de consumo ou serviços contratados.

WebGL é necessário. Uma mensagem permite tentar novamente se o renderizador não abrir. Layout móvel e pointer/teclado são verificados, sem alegar teste em telefone físico, Safari, gamepad, acessibilidade integral ou FPS universal. Veja [validação](docs/validation.md), [design](docs/game-design.md) e [assets/licenças](docs/assets.md).

Código e arte originais sob [MIT](LICENSE), © 2026 Gustavo Paz. Licenças de terceiros preservadas em `public/third-party.txt` e no export.
