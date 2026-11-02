# Assets e licenças

Quadras, bola, bandeira, pilares, muros, areia, logotipo e disposição da interface foram criados com geometria e CSS neste projeto. Não há imagens, texturas, fontes, modelos ou músicas externos. Tipografia do sistema. Efeitos de áudio são ondas curtas sintetizadas após ativação opcional pelo jogador.

PixiJS e dependências de produção têm avisos integrais em `public/third-party.txt`, incluído na demo. `scripts/licenses.mjs` os gera a partir dos pacotes instalados e lockfile a cada build. O pacote `@pixi/colord` 2.9.6 informa MIT e repositório upstream `omgovich/colord`, mas não inclui o arquivo de licença na distribuição; preservamos uma cópia upstream em `docs/licenses/colord.txt`, obtida de https://raw.githubusercontent.com/omgovich/colord/master/LICENSE.md. Demais textos vêm dos arquivos LICENSE dos próprios pacotes. Preservamos MIT, ISC e BSD-3-Clause conforme aplicável, sem atribuir autoria alheia ao proprietário do projeto.

Referência mecânica genérica: minigolfe, ângulo, força e rebotes. Pistas, regras de campanha e apresentação próprias; sem copiar mapas, marcas, personagens ou assets de jogo comercial.

Documentação consultada: [Application do PixiJS](https://pixijs.com/8.x/guides/components/application), [adaptação para CSP](https://github.com/pixijs/pixijs/blob/dev/skills/pixijs-environments/SKILL.md) e [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). O módulo `pixi.js/unsafe-eval` fornece o caminho compatível com CSP sem liberar `unsafe-eval` na política de scripts.
