# Crafty — site institucional

Site institucional fictício para o banco digital **Crafty** com animações scroll-trigger cinematográficas.

## Stack
- HTML5 + CSS3 (custom properties, fluid type)
- JavaScript vanilla
- GSAP 3.12 + ScrollTrigger (via CDN)
- Fontes: Inter / Inter Tight (Google Fonts)

## Como rodar
Não tem build step. Basta servir a pasta com qualquer servidor estático:

```bash
# Opção 1 — Python
python -m http.server 5173

# Opção 2 — Node (sem instalar nada)
npx serve

# Opção 3 — VSCode Live Server (extensão)
```

Abra `http://localhost:5173`.

> ⚠️ Não abra direto pelo `file://` — algumas features de fontes/GSAP podem se comportar mal.

## Estrutura
```
crafty-site/
├── index.html
├── assets/
│   ├── css/style.css
│   ├── js/main.js
│   └── img/         (opcional — para trocar cartões por imagens reais)
└── README.md
```

## Seções do site
1. **Nav** — sticky, ficha sólida ao rolar
2. **Hero** — 3 cartões empilhados com parallax 3D do cursor + scroll
3. **Manifesto** — texto split-words que sobe letra a letra
4. **Cartões (PIN)** — leque que abre, alinha em fila e dá zoom no central conforme o scroll
5. **App** — mockup de iPhone com UI montando em cascata + saldo com count-up
6. **Stats** — 4 números com contagem animada
7. **Features** — grid 3×2 com glow seguindo o cursor
8. **Trust** — selos de confiança (BACEN, FGC, PCI, ISO)
9. **CTA final** — chamada para abertura de conta
10. **Footer** — institucional

## Paleta
- Primária: `#0047C7`
- Secundária (deep): `#032A7A`
- Destaque/UI: `#2E6BFF`
- Neutros: `#3A404A` `#D9DDE4` `#F5F7FA`

## Customização rápida

### Trocar copy
Todas as strings estão em `index.html` — sem i18n, sem template. Edita direto.

### Trocar cartões pelos PNGs reais
Os cartões hoje são **recriados em CSS puro** (não dependem de imagem). Se quiser usar os PNGs que você tem:

1. Salve cada cartão (azul/branco/preto) como PNG transparente em `assets/img/`
2. Em `index.html`, substitua cada `<div class="card card--blue hero-card">…</div>` por:
   ```html
   <img class="hero-card" src="assets/img/card-blue.png" alt="">
   ```
3. Em `style.css`, comente `.card { ... }` ou ajuste `.hero-card { width: 340px; aspect-ratio: auto; }`

### Trocar logo
Edite o SVG inline em `index.html` (busque por `class="logo-mark"`).

## Performance
- ~0 dependências JS além do GSAP (CDN, cacheado)
- Fontes com `display=swap` + preconnect
- Animações usam `will-change` + GPU transforms (sem layout shift)
- `prefers-reduced-motion` honrado em todos os triggers

## Compatibilidade
Funciona em Chrome/Edge/Firefox/Safari modernos (últimas 2 versões). IE11 não é suportado (clamp, custom properties, backdrop-filter).
