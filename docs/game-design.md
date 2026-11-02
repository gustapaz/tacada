# Tacada — pequenos desvios, grandes jogadas

Minigolfe de precisão single-player local. O verbo central é mirar e dosar uma tacada, observar a trajetória, planejar a seguinte e completar o circuito. A decisão de ângulo/força é diferente da memória de Síncope, stealth em grade de Furtivo, cartas de Brasão, torre de Ápice, rotação de Vagalume e paddle do Ricochete.

## Escopo fechado

Seis quadras autorais: reta de introdução, muro/corredor alto, desvio inferior/pilar, janela com areia, zigue-zague e jardim de três pilares. Paredes e pilares rebatem, areia aumenta atrito, copo captura bola próxima com velocidade baixa. Cada pista permite 12 tacadas; a última ainda pode vencer, mas parar fora do copo após ela perde o circuito. Seis pistas completas vencem. Entre pistas o jogador avança explicitamente. Reposicionar no início custa uma tacada; reiniciar circuito volta à pista 1. Recordes locais por pista e menor total do circuito; sem competição online, contas ou serviços.

Mira por arraste a partir da bola (puxar para trás e soltar), além de controles DOM de ângulo e força e botão Tacar. Setas no campo focado ajustam ângulo, Espaço dispara, P pausa/Escape retoma. Pointer cancel/perda de foco cancela arraste; resize usa retângulo real. Alvo mobile com botões grandes, sem multitouch obrigatório.

## Tecnologia e apresentação

PixiJS 8 + TypeScript + Vite, sem framework de UI. Modelo de física independente com passo fixo 1/120 s, velocidade máxima 600 unidades/s e paredes espessas para evitar atravessamento. Atrito 90 no piso / 250 na areia; restituição 0,78. Recuperação de atraso limitada, pausa em blur/visibilidade. Animação reduzida resolve a mesma tacada por passos fixos imediatamente, sem alterar as regras; testes da campanha podem usar essa opção e devem declarar isso.

Quadras suspensas em menta com bordas coral, fundo verde-claro, sombra e topografia gráfica, bandeira alta e bola marfim. HUD de placar na borda, título compacto, sem landing page ou painel lateral. Arte/sons procedurais originais, sem imagens/fontes externas. WebGL necessário para Pixi; erro recuperável explícito se indisponível. Áudio opcional desligado inicialmente, movimento reduzido local e do sistema. DPR limitado a 2, renderização parada quando ocioso.

## Conclusão e limites

Provar rotas para as seis pistas por simulação real e controles normais. Testar colisões, areia, captura rápida/lenta, limite de tacadas, estados finais, reset, pausa, save e coordenadas. Jogar circuito local e público, incluindo ao menos uma tacada animada normal e campanha com movimento reduzido se usado. Testar viewport móvel e entrada por pointer/teclado sem alegar telefone físico, Safari ou acessibilidade total. Publicar repositório e GitHub Pages gratuitos, noreply e somente proprietário nos commits; scanners confiáveis antes de publicar.
