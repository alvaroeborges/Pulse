# PULSE CRIATIVE MKT — Website

Site institucional da **Pulse Criative MKT**, feito só com **HTML5, CSS3 e JavaScript puro**, sem frameworks e sem etapa de build.

```text
Pulse/
├── index.html            → estrutura e textos do site
├── privacidade.html      → Política de Privacidade (LGPD)
├── robots.txt / sitemap.xml / site.webmanifest → SEO e ícones do app
├── css/style.css         → todo o visual (organizado por seções)
├── js/i18n.js            → traduções em inglês e espanhol
├── js/script.js          → interações + CONFIG (WhatsApp, Instagram, e-mail)
├── assets/
│   ├── fonts/            → Manrope e Unbounded (hospedadas no site, sem Google Fonts)
│   ├── img/
│   │   ├── pulse-girl.webp / .png     → personagem do Hero
│   │   ├── pulse-avatar.webp / .png   → mascote
│   │   ├── pulse-symbol.webp / .png   → símbolo "P" com fundo transparente
│   │   ├── pulse-logo.webp (@2x/@3x) / .png → logo completo (rodapé)
│   │   ├── pulse-wordmark.webp (@2x/@3x)    → palavra "PULSE" oficial (cabeçalho e preloader)
│   │   └── originais/                 → arquivos originais em resolução máxima (Logo.PNG, Simbolo.PNG)
│   └── icons/
│       ├── favicon.ico / favicon-32.png / favicon.png
│       ├── apple-touch-icon.png
│       └── icon-192.png / icon-512.png / icon-maskable-512.png (usados em site.webmanifest)
└── README.md
```

---

## 1. Como abrir o projeto

1. Abra a pasta `Pulse` no **Visual Studio Code** (`Arquivo → Abrir Pasta`).
2. Instale a extensão **Live Server** (autor: Ritwick Dey) pela aba de extensões (`Ctrl+Shift+X`).
3. Clique com o botão direito em `index.html` → **Open with Live Server**
   (ou clique em **Go Live** na barra inferior do VS Code).
4. O site abre em `http://127.0.0.1:5500`. Cada arquivo salvo recarrega a página sozinho.

Também dá para abrir o `index.html` direto no navegador com dois cliques. Não existe backend.

---

## 2. Configurações (WhatsApp, Instagram, e-mail)

Tudo fica no começo de **`js/script.js`**:

```javascript
// Número do WhatsApp: somente dígitos, com DDI + DDD. Ex.: "5511999999999"
const whatsappNumber = "5534991338144"; // (34) 99133-8144

const CONFIG = {
    whatsapp: whatsappNumber,
    instagram: "https://www.instagram.com/pulse.criativemkt/",
    email: "pulse.criativemkt@gmail.com",
    web3formsKey: "",            // registro dos contatos do formulário
    analytics: {
        ga4: "",                 // Google Analytics 4 ("G-XXXXXXXXXX")
        metaPixel: ""            // Meta Pixel ("123456789012345")
    }
};
```

| O que alterar | Onde | Efeito |
|---|---|---|
| **WhatsApp** | `whatsappNumber` | Já configurado com (34) 99133-8144. O ícone do topo, o CTA "Vamos conversar" e o link do rodapé abrem o WhatsApp. Se ficar vazio, esses botões levam ao formulário de contato. |
| Mensagem inicial do WhatsApp | `js/i18n.js`, chave `wa.message` (uma por idioma) | Texto que já vem preenchido na conversa. |
| **Instagram** | `CONFIG.instagram` | Atualiza todos os links marcados com `data-instagram`. Para trocar o texto `@pulse.criativemkt`, edite o `index.html`. |
| **Registro dos contatos** | `CONFIG.web3formsKey` | Crie a chave grátis em [web3forms.com](https://web3forms.com) com o e-mail da Pulse. Cada envio do formulário chega nesse e-mail, mesmo se a pessoa desistir no WhatsApp. Vazio = desativado. |
| **Google Analytics / Meta Pixel** | `CONFIG.analytics` | Cole os IDs. O aviso de cookies (LGPD) passa a aparecer, e as ferramentas só carregam se a pessoa aceitar. Contatos (formulário e cliques no WhatsApp) viram o evento `generate_lead` no GA4 e `Contact` no Pixel. Vazio = nada é carregado e o aviso não aparece. |
| Mensagem dos serviços | `js/i18n.js`, chave `wa.service` | Cada serviço abre o WhatsApp com "Quero saber mais sobre {serviço}". |
| **E-mail** | `CONFIG.email` | Já configurado com pulse.criativemkt@gmail.com. Usado pelo botão "Enviar por e-mail" e por todos os links marcados com `data-email-link` (menu, contato, rodapé). Para trocar o texto exibido, edite o `index.html`. |

### Como o formulário envia

O formulário tem **dois botões** (`data-channel` no `index.html`). Depois da validação, a função `sendForm()` em `js/script.js`:

- **Enviar pelo WhatsApp** (`data-channel="whatsapp"`): abre o WhatsApp com os dados do formulário já escritos na mensagem.
- **Enviar por e-mail** (`data-channel="email"`): abre o programa de e-mail (`mailto:`) para `CONFIG.email`, com assunto e corpo preenchidos.

Os dados continuam no formulário depois do clique, caso a pessoa volte sem enviar.

A validação (nome, e-mail, WhatsApp com DDD e mensagem com no mínimo 10 caracteres) fica em `initForm()`, no objeto `rules`.

---

### Antes de publicar

- Troque `https://www.pulsecriativemkt.com.br` pelo domínio final em `index.html` (canonical, Open Graph e dados estruturados), `privacidade.html`, `robots.txt` e `sitemap.xml`.
- Em `index.html`, nos dados estruturados (`application/ld+json`), acrescente a cidade (`addressLocality`).
- Revise `privacidade.html` (de preferência com um advogado) e preencha o CNPJ, se houver.

---

## 3. Como trocar as imagens

As imagens ficam em `assets/img/`. Para trocar, mantenha o mesmo nome ou atualize os caminhos no `index.html`.

| Imagem | Onde aparece | No `index.html` |
|---|---|---|
| `pulse-girl` | Hero | `<figure class="hero__character">` |
| `pulse-avatar` | Seção do mascote | `<figure class="avatar__figure">` |
| `pulse-symbol` | Logo, preloader, seção Sobre, placeholders | procure por `pulse-symbol` |

| `og-image.jpg` | Prévia ao compartilhar o link (WhatsApp, Instagram, LinkedIn) | `<meta property="og:image">` |

Cada imagem tem **3 tamanhos** em WebP (normal, `@2x` e `@3x`) e um PNG de reserva. O navegador escolhe sozinho o tamanho certo para a tela, usando a largura real de cada arquivo (`767w`, `1534w`…) e o `sizes` (o tamanho em que a imagem aparece no layout):

```html
<picture>
    <source srcset="assets/img/pulse-girl.webp 767w, assets/img/pulse-girl@2x.webp 1534w, assets/img/pulse-girl@3x.webp 2301w"
            sizes="(max-width: 1023px) min(78vw, 460px), (min-width: 1440px) 700px, 640px" type="image/webp">
    <img src="assets/img/pulse-girl.png" alt="..." width="767" height="868">
</picture>
```

Ao trocar uma imagem:
- gere as 3 versões (largura original, ×2 e ×3) e atualize os números `w` no `srcset`;
- atualize `width` e `height` com as medidas novas (isso evita que a página "pule" enquanto carrega);
- imagens abaixo da primeira tela levam `loading="lazy"` (só carregam quando a pessoa chega perto). A do Hero **não** deve ter `loading="lazy"`.

Para converter para WebP você pode usar o [Squoosh](https://squoosh.app).

### Imagem de compartilhamento (`og-image.jpg`)

Tem 1200×630 px, o formato que WhatsApp, Instagram, LinkedIn e Facebook usam na prévia do link. **Ao publicar o site, troque `https://www.pulsecriativemkt.com.br` pelo domínio final** em `canonical`, `og:url`, `og:image` e `twitter:image`, no `<head>` do `index.html`. As redes sociais só leem a imagem de prévia com o endereço completo. Para testar a prévia depois de publicar, use o [Sharing Debugger do Facebook](https://developers.facebook.com/tools/debug/).

---

## 4. Como adicionar projetos ao portfólio

O portfólio tem um **filtro por serviço** e um projeto de exemplo para cada um dos 9 serviços (Desenvolvimento de Logo, Identidade Visual, Tráfego Pago, Social Media, Filmmaker, Imagens de Drone, Marketing Digital, Branding e Criação de Sites). Eles são **placeholders** e aparecem com o selo "ESPAÇO RESERVADO". No `index.html`, seção `id="projetos"`:

1. Coloque a imagem do projeto em `assets/img/projetos/` (crie a pasta).
2. Copie um bloco `<article class="project">…</article>`.
3. Troque o conteúdo de `.project__media` por:

   ```html
   <div class="project__media">
       <img src="assets/img/projetos/nome-do-projeto.webp"
            alt="Descrição do projeto"
            decoding="async" data-parallax-media>
   </div>
   ```

4. Preencha **Cliente**, **Categoria** e **Ano** em `.project__meta`.
5. Mantenha o atributo `data-category` do `<article>` com o serviço do projeto. É ele que liga o projeto ao botão do filtro: `logo`, `identidade`, `trafego`, `social`, `filmmaker`, `drone`, `digital`, `branding` ou `sites`.
6. Remova a classe `project--placeholder` (o selo some).

Tamanhos disponíveis (classe no `<article>`):

- `project--large`: grande, à esquerda
- `project--tall`: vertical, deslocado para baixo
- `project--wide`: horizontal largo
- `project--full`: largura total
- sem modificador: tamanho padrão

**Novo serviço no filtro:** adicione um botão `<button class="filter-btn" data-filter="novo">` em `.projects__filter` e use `data-category="novo"` nos projetos.

---

## 5. Como alterar textos

Todos os textos estão no `index.html`, separados por comentários (`<!-- ===== HERO ===== -->`, `<!-- ===== SERVIÇOS ===== -->`…).

Detalhes que vale saber:

- **Título do Hero:** cada `<span class="line">` é uma linha da animação de entrada.
- **Seção de impacto** (`id="impacto"`): basta editar o texto. O que estiver dentro de `<em class="text-gradient">` ganha o gradiente.
- **Manifesto:** cada linha é um letreiro que desliza sem parar (e pausa ao passar o mouse). A frase aparece em dois `<span>` iguais para o loop não ter emenda: ao editar, mude os dois. A velocidade fica em `.manifesto__track` no CSS (`animation: marquee 38s`). O `<h2 class="visually-hidden">` é a versão lida por leitores de tela e buscadores.
- **Gradiente em qualquer palavra:** envolva a palavra em `<em class="text-gradient">palavra</em>`.

SEO (título, descrição, Open Graph, canonical) fica no `<head>` do `index.html`. **Troque o domínio** do `canonical` e das tags de prévia (veja a seção 3) quando o site for publicado.

---

## 6. Idiomas (português, inglês e espanhol)

O site abre em **português do Brasil**. O visitante pode trocar para **inglês** ou **espanhol** no seletor `PT ▾` do topo, e a escolha fica salva no navegador para a próxima visita.

- **Textos em português:** ficam no próprio `index.html`. Edite normalmente.
- **Textos em inglês e espanhol:** ficam em `js/i18n.js`, nos blocos `en` e `es`.
- Cada texto traduzível tem no HTML um atributo `data-i18n="chave"`. A mesma chave existe em `js/i18n.js`.
- Atributos (como `alt` e `aria-label`) usam `data-i18n-attr="alt:chave"`.
- Se faltar uma chave em inglês ou espanhol, o texto em português continua aparecendo.

**Para traduzir um texto novo:**

1. No HTML, adicione `data-i18n="minha.chave"` ao elemento (o conteúdo em português fica ali mesmo).
2. Em `js/i18n.js`, adicione `'minha.chave': 'Texto em inglês'` no bloco `en` e `'minha.chave': 'Texto en español'` no bloco `es`.

O bloco `pt` do `i18n.js` guarda só as mensagens geradas pelo JavaScript (erros do formulário, mensagem do WhatsApp etc.).

O selo dos projetos de exemplo ("ESPAÇO RESERVADO") vem do atributo `data-badge` em `.project__media`.

---

## 7. Como alterar cores e tipografia

No começo de `css/style.css`, em `:root`:

```css
:root {
    --bg-primary: #05030A;
    --bg-secondary: #0D0715;
    --deep-purple: #3A0B55;
    --purple: #7B20D3;
    --magenta: #D900A8;
    --pink: #FF1DB8;
    --white: #FFFFFF;

    --gradient: linear-gradient(135deg, var(--purple) 0%, var(--magenta) 50%, var(--pink) 100%);

    --font-display: "Unbounded", ...;
    --font-body: "Manrope", ...;
}
```

Mudar uma variável atualiza o site inteiro. Os tamanhos de texto e os espaçamentos usam `clamp()` (`--fs-hero`, `--fs-h2`, `--section-space`…), então se ajustam sozinhos a cada tela.

As fontes vêm do Google Fonts (link no `<head>`). Para trocar, altere o link e as variáveis `--font-display` / `--font-body`.

---

## 8. Interações e onde ficam

| Recurso | JavaScript (`script.js`) | CSS (`style.css`) |
|---|---|---|
| Menu no topo (`+ LABEL`) / fullscreen abaixo de 1200px | `initMenu()` | bloco `MENU` |
| Seletor de idioma (PT / EN / ES) | `initI18n()`, `applyLanguage()` | bloco `LANGUAGE` |
| Ícones Instagram / WhatsApp (gradiente neon) | — | bloco `SOCIAL ICONS` (gradiente em `#pulse-icon-gradient` no `index.html`) |
| Botões magnéticos | `initMagnetic()` (atributo `data-magnetic`) | — |
| Smooth scroll | `initSmoothScroll()` | — |
| Partículas do Hero | `initHeroParticles()` | — |
| Parallax do Hero | `initHeroParallax()` (atributo `data-depth`) | — |
| Parallax no scroll (símbolo do Sobre, mídias dos projetos) | `initScrollParallax()` | — |
| Prévia que segue o mouse nos serviços | `initServices()` | bloco `SERVICES` |
| Mascote que acompanha o mouse | `initAvatar()` | bloco `AVATAR` |
| Cards dos diferenciais (borda neon girando, brilho que segue o mouse, inclinação 3D) | `initPillars()` | bloco `DIFFERENTIALS` |

### Easter eggs

- Passe o mouse sobre o logo: o símbolo pulsa como um batimento cardíaco.
- Clique **5 vezes seguidas** no logo do topo (ou no "PULSE" gigante do rodapé): a página rola até o mascote e ele dança.

---

## 9. Acessibilidade e desempenho

- HTML semântico, `alt` em todas as imagens, link "Pular para o conteúdo" e foco visível.
- Navegação completa por teclado. `Esc` fecha o menu mobile.
- Com `prefers-reduced-motion` ativo, partículas, parallax e animações são desligados.
- O cursor do mouse é o padrão do sistema. Os efeitos magnéticos só funcionam com mouse.
- A página carrega tudo de uma vez: todo o conteúdo e as imagens aparecem juntos após a tela de carregamento, sem surgir aos poucos durante a rolagem. As imagens são WebP com `decoding="async"`. As animações usam só `transform` e `opacity`, e as partículas param quando o Hero sai da tela.
- Sem JavaScript o conteúdo continua visível: as animações de entrada dependem da classe `.js`.
