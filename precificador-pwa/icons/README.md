# Ícones PWA — Precificador da Danielle

Fonte única da identidade: `precificador-pwa/logo.jpg` (777×614). Os PNGs desta pasta foram
gerados a partir dela, centralizados sobre o fundo creme `#FAF6F0`.

## Tamanhos Gerados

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
| `maskable-icon-512.png` | 512×512 | Maskable icon (Android adaptive, zona segura) |
| `apple-touch-icon.png` | 180×180 | iOS home screen |
| `favicon-32x32.png` | 32×32 | Browser favicon |
| `favicon-16x16.png` | 16×16 | Browser favicon |
| `shortcut-new.png` | 96×96 | Atalho "Nova Peça" |
| `shortcut-history.png` | 96×96 | Atalho "Histórico" |

## Como Gerar

```powershell
cd precificador-pwa
npm run build:icons
```

O script usa `pwa-asset-generator` com `./logo.jpg` como entrada e atualiza `manifest.json`.
Alternativamente, os PNGs podem ser rasterizados localmente com qualquer ferramenta de imagem
centralizando `logo.jpg` sobre `#FAF6F0` (escala de 86% para ícones comuns e 60% para o maskable).

## Checklist de Validação

- [ ] Todos os tamanhos gerados a partir de `logo.jpg`
- [ ] `maskable-icon-512.png` tem zona segura (conteúdo centralizado)
- [ ] Ícones testados no Chrome DevTools > Application > Manifest
- [ ] Apple touch icon funciona no iOS
- [ ] Favicon aparece na aba do navegador
- [ ] Splash screens funcionam no Android

## Notas

- O `maskable-icon-512.png` deve ter o conteúdo centralizado para funcionar como ícone adaptável no
  Android.
- Para iOS, o `apple-touch-icon.png` (180×180) é obrigatório.
- Teste em dispositivo real: `npm run dev`, abra no celular e escolha "Adicionar à tela inicial".
