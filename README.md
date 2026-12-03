# Alto Hama Café · Okulia Kondjo (`v1.0`)

Experiência web full-stack **Node.js + React 19 + Three.js / React Three Fiber + Blender 5.3** desenhada à medida para o **Alto Hama Café** (*Okulia Kondjo*), situado na **Maianga, em frente ao campo de futebol da Escola Russa (Rua do Prédio do Livro / R. Kwame Nkrumah, Luanda, Angola)**.

- **Repositório GitHub:** `https://github.com/Welltonjoao/alto-hama`
- **Produção Vercel:** `https://alto-hama.vercel.app`
- **Telefone / WhatsApp Oficial:** `+244 923 613 880` (`https://wa.me/244923613880`)
- **Instagram Oficial:** `@altohamacafe` (`https://www.instagram.com/altohamacafe/`)
- **Website Oficial:** `https://www.altohama.com/`

---

## Destaques Técnicos & Arquitetura

1. **Modelação 3D Autoral em Blender 5.3 (`scripts/build-altohama-assets.py`):**
   - `public/models/can-cup-altohama.glb` (`2.142` polígonos): O icónico **copo reutilizável transparente em formato de lata** do Alto Hama com tampa de alumínio escovado `202`, anilha, palhinha de vidro inclinada, cubos de gelo e rótulo curvo oficial `ALTO HAMA · Okulia Kondjo ·` extraído das fotografias reais da fachada.
   - `public/models/cappuccino-brulle.glb` (`1.903` polígonos): Chávena artesanal sobre o característico **pires turquesa vidrado** do Alto Hama, coroada com crosta caramelizada maçaricada (`brulle-crust.png`), lasca de caramelo âmbar e colher em latão.
   - Shader GLSL marmoreado (`CAN_SWIRL_FRAG`) para as cascatas cremosas de **Sweet Cream na Lata** e **Iced Mocha & Caramelo na Lata**, mais pré-aquecimento GPU (`ShaderPrewarmer`) e pré-alocação sem fugas de memória.
2. **Motor Backend Node.js (`server/baristaEngine.mjs`, `server/index.mjs`, `api/*.js`):**
   - `GET /api/status`: Telemetria em tempo real no fuso `Africa/Luanda` (`WAT`, `UTC+1`) segundo o horário oficial (`Dom–Qua 07:30–19:00` · `Qui–Sáb 07:30–21:00`), lote do dia e estimativa dinâmica de preparo.
   - `POST /api/pairing`: **Sommelier Barista** interativo (matriz `3×3` de momento × perfil sensorial) com salto direto para inspeção 3D e adição instantânea da dupla à comanda.
   - `POST /api/comanda`: Emissor validado de comandas `AH-XXXX` para **Consumo na Mesa**, **Takeaway em Copo Lata Reutilizável**, **Entrega WhatsApp (`+244 923 613 880`)** e canais parceiros (**Mano, Mamboo e Tupuca**).
3. **Controlo Tátil Direcional Inteligente em Mobile:**
   - Arrasto horizontal (`|dx| > |dy|`) roda a lata/chávena 3D em `360°` com inércia física; arrasto vertical faz scroll nativo fluido (`touch-action: pan-y`) sem nunca prender o utilizador no topo.

---

## Executar Localmente

```bash
npm install
npm run dev       # Desenvolvimento Vite + Middleware Node.js (/api/*)
npm run build     # Compilação TypeScript + Bundle Vite otimizado
npm run start     # Servidor HTTP Node.js autónomo (produção local)
```

---

engineered by **Organic** (`https://www.organicmidia.art/`)
