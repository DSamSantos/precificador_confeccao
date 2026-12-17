# Ícones PWA — Precificador da Danielle

## Tamanhos Necessários

| Arquivo | Tamanho | Uso |
|---------|---------|-----|
| `icon-72.png` | 72×72 | Android legacy |
| `icon-96.png` | 96×96 | Android legacy |
| `icon-128.png` | 128×128 | Chrome Web Store |
| `icon-144.png` | 144×144 | Android splash |
| `icon-152.png` | 152×152 | iOS iPad |
| `icon-192.png` | 192×192 | Android home screen |
| `icon-384.png` | 384×384 | Android splash large |
| `icon-512.png` | 512×512 | Android splash / Play Store |
| `maskable-icon-512.png` | 512×512 | Maskable icon (Android adaptive) |
| `apple-touch-icon.png` | 180×180 | iOS home screen |
| `favicon-32x32.png` | 32×32 | Browser favicon |
| `favicon-16x16.png` | 16×16 | Browser favicon |

## Como Gerar

### Opção 1: PWA Asset Generator (Recomendado)
```bash
npx pwa-asset-generator ./logo.svg ./icons \
  --icon-only \
  --favicon \
  --apple-touch-icon \
  --manifest ./manifest.json \
  --background "#FAF6F0" \
  --theme-color "#C45A2A" \
  --padding 0.1
```

### Opção 2: Online Tools
- https://www.pwabuilder.com/imageGenerator
- https://realfavicongenerator.net/
- https://favicon.io/favicon-generator/

### Opção 3: ImageMagick (se tiver logo.svg)
```bash
# Exemplo com ImageMagick
for size in 72 96 128 144 152 192 384 512; do
  magick logo.svg -resize ${size}x${size} icons/icon-${size}.png
done
magick logo.svg -resize 512x512 -background "#FAF6F0" -gravity center -extent 512x512 icons/maskable-icon-512.png
magick logo.svg -resize 180x180 icons/apple-touch-icon.png
magick logo.svg -resize 32x32 icons/favicon-32x32.png
magick logo.svg -resize 16x16 icons/favicon-16x16.png
```

## Design do Ícone

**Conceito:** Agulha + Linha formando "D" (Danielle) + coração (amor/costura)
**Cores:**
- Fundo: `#FAF6F0` (creme-papel)
- Primária: `#C45A2A` (terracota)
- Acento: `#D4A537` (ocre-dourado)

**SVG Base (logo.svg):**
```xml
<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <!-- Background circle -->
  <circle cx="256" cy="256" r="240" fill="#FAF6F0"/>
  
  <!-- Needle (agulha) -->
  <path d="M256 80 L256 320" stroke="#C45A2A" stroke-width="12" stroke-linecap="round"/>
  
  <!-- Thread forming D (linha formando D) -->
  <path d="M256 320 Q320 320 320 256 Q320 192 256 192 Q192 192 192 256 Q192 320 256 320" 
        fill="none" stroke="#D4A537" stroke-width="8" stroke-linecap="round"/>
  
  <!-- Heart at needle eye (coração no olho da agulha) -->
  <path d="M256 100 C270 90 290 100 256 120 C222 100 242 90 256 100" 
        fill="#C45A2A" transform="scale(0.8) translate(20,20)"/>
  
  <!-- Small stitches (pontinhos) -->
  <g stroke="#D4A537" stroke-width="3" stroke-linecap="round">
    <line x1="200" y1="300" x2="220" y2="290"/>
    <line x1="240" y1="310" x2="260" y2="300"/>
    <line x1="280" y1="295" x2="300" y2="305"/>
  </g>
</svg>
```

## Checklist de Validação

- [ ] Todos os tamanhos gerados
- [ ] `maskable-icon-512.png` tem safe zone (10% padding)
- [ ] Ícones testados no Chrome DevTools > Application > Manifest
- [ ] Apple touch icon funciona no iOS
- [ ] Favicon aparece na aba do navegador
- [ ] Splash screens funcionam no Android

## Notas

- O `maskable-icon-512.png` deve ter conteúdo centralizado com 10% de padding (safe zone) para funcionar como ícone adaptável no Android
- Para iOS, o `apple-touch-icon.png` (180×180) é obrigatório
- Teste em dispositivo real: `npm run dev` → abra no celular → "Adicionar à tela inicial"