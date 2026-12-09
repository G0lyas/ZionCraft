# MINE LUIZ — projeto organizado

Abra `index.html` no navegador (funciona offline, direto do arquivo).

```
index.html            estrutura da página, container por container (menus, HUD, toque, avisos)
css/                  estilos, 1 arquivo por área (fontes, base, menus, HUD, inventário, toque, mod menu, animações, responsivo)
js/vendor/            Three.js r128 (MIT) — minificado, não mexer
js/data/              dados pesados: áudio em base64 e tabela de armas
js/game/01…36-*.js    código do jogo, divido por assunto, na ordem de execução
```

Importante: os arquivos de `js/game/` compartilham o mesmo escopo global e **devem ser carregados nesta ordem**
(já está certa no `index.html`). Para adicionar um recurso novo, crie `37-seu-recurso.js` e inclua o `<script>` no fim da lista.


## Controles mobile e mobs
Os ícones PNG dos controles ficam em `assets/` (ataque.png, zoom.png, pulo.png, colocar.png, inventario.png, agachar.png, pausa.png e mod.png). Os mobs receberam animação idle sutil e alcance de percepção hostil um pouco maior.
