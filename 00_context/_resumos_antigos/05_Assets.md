Temos um arquivo `indesigns-post1.html` já pronto com o design e textos corretos.

1. Renomeie os arquivos em `.claude/skills/run-carrossel-generator/Indesigns/`:
   - Gemini_Generated_Image_fzerkvfzerkvfzer.* → CAPA
   - Gemini_Generated_Image_3wlfwe3wlfwe3wlf.* → DEPOIS_entrada
   - Gemini_Generated_Image_gd6hyfgd6hyfgd6h.* → DEPOIS_atendimento
   - Gemini_Generated_Image_6thvgw6thvgw6thv.* → DEPOIS_homeoffice
   - Enscape_2025-10-07-09-20-38.* → DETALHE_estante
   - Gemini_Generated_Image_inbvmainbvmainbv.* → DEPOIS_panoramico

2. Renomeie em `.claude/skills/run-carrossel-generator/Indesigns/Amtes/`:
   - IMG_9375.* → ANTES_sala
   - IMG_9380.* → ANTES_copa
   Mova ambos para a pasta `Indesigns/` raiz.

3. NÃO mexa no conteúdo do `indesigns-post1.html`. Só verifique as extensões reais dos arquivos e atualize apenas os paths das imagens no CSS se a extensão não for .jpg.

4. Execute:
node .claude/skills/run-carrossel-generator/driver.mjs indesigns-post1.html slides-indesigns 9# Indesigns — Assets

## Marca

- Manual de identidade visual (PDF) → `01_brand/assets/MANUAL INDESIGNS.pdf`
- Índice de assets → `01_brand/assets/index.md`

## Fotos

- `Fotos para o site/` — 5 fotos aprovadas para o site
  - INDIRA-9.jpg
  - INDIRA-33.jpg
  - INDIRA-36.jpg
  - INDIRA-39.jpg
  - INDIRA-49.jpg

## Paleta oficial

| Nome | Hex |
|------|-----|
| Azul profundo | `#173a4a` |
| Teal | `#3c6e71` |
| Verde-cinza | `#8ab0ab` |
| Bege claro | `#d1d3c4` |
| Off-white | `#ececea` |

## Tipografia

Ver `01_brand/brand_identity.md`

---

> Novos assets enviados pela cliente: salvar em `01_brand/assets/` ou `Fotos para o site/` conforme tipo.
