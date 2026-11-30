/* ==========================================================================
   PULSE CRIATIVE MKT — script.js
   Módulos: CONFIG · UTILS · IDIOMAS · PRELOADER · MENU · MAGNETIC
            SMOOTH SCROLL · HERO (partículas + parallax)
            PARALLAX NO SCROLL · SERVIÇOS · MASCOTE · PORTFÓLIO · PILARES · LINKS
            SERVIÇOS → WHATSAPP · WHATSAPP FLUTUANTE · COOKIES/MEDIÇÃO
            FORMULÁRIO (+ registro Web3Forms) · EASTER EGG
   ========================================================================== */

'use strict';

/* ==========================================================================
   CONFIGURAÇÕES EDITÁVEIS
   Preencha aqui os dados reais da empresa.
   ========================================================================== */

// Número do WhatsApp: somente dígitos, com DDI + DDD. Ex.: "5511999999999"
const whatsappNumber = "5534991338144"; // (34) 99133-8144

const CONFIG = {
    whatsapp: whatsappNumber,
    // A mensagem inicial do WhatsApp fica em js/i18n.js (chave "wa.message"), uma por idioma.
    instagram: "https://www.instagram.com/pulse.criativemkt/",
    // E-mail que recebe os contatos (botão "Enviar por e-mail" e links mailto)
    email: "pulse.criativemkt@gmail.com",

    // Registro dos contatos do formulário (Web3Forms, gratuito).
    // 1. Acesse https://web3forms.com, informe o e-mail da Pulse e receba a "Access Key".
    // 2. Cole a chave abaixo. Cada envio do formulário chega nesse e-mail,
    //    mesmo que a pessoa desista de enviar a mensagem no WhatsApp.
    // Vazio = o formulário continua funcionando só pelo WhatsApp/e-mail.
    web3formsKey: "288942d7-45fa-44af-8f3d-aad26f0b8131",

    // Medição (só é ativada se a pessoa aceitar os cookies).
    // Vazio = nada é carregado e o aviso de cookies não aparece.
    analytics: {
        ga4: "",        // Google Analytics 4, ex.: "G-XXXXXXXXXX"
        metaPixel: ""   // Meta Pixel (Facebook/Instagram Ads), ex.: "123456789012345"
    }
};


/* ==========================================================================
   UTILS
   ========================================================================== */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const lerp = (start, end, amount) => start + (end - start) * amount;

/** Progresso (0 → 1) de um elemento atravessando a viewport. */
function getProgress(element, startOffset = 1, endOffset = 0) {
    const rect = element.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * startOffset;
    const end = vh * endOffset - rect.height;
    return clamp((start - rect.top) / (start - end), 0, 1);
}

/** Mouse normalizado (-1 → 1) em relação ao centro da tela. */
const mouse = { x: 0, y: 0, clientX: 0, clientY: 0 };

window.addEventListener('pointermove', (event) => {
    mouse.clientX = event.clientX;
    mouse.clientY = event.clientY;
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (event.clientY / window.innerHeight) * 2 - 1;
}, { passive: true });

/**
 * Loop de animação que só roda enquanto é necessário.
 * `step()` desenha um quadro e retorna true para continuar ou false para pausar.
 */
function createLoop(step) {
    let frame = null;
    const tick = () => { frame = step() ? requestAnimationFrame(tick) : null; };
    return {
        start() { if (frame === null) frame = requestAnimationFrame(tick); },
        stop() { cancelAnimationFrame(frame); frame = null; }
    };
}

const toast = (() => {
    const element = $('.toast');
    let timer;
    return (message) => {
        element.textContent = message;
        element.classList.add('is-visible');
        clearTimeout(timer);
        timer = setTimeout(() => element.classList.remove('is-visible'), 3200);
    };
})();

document.documentElement.classList.add('js');


/* ==========================================================================
   IDIOMAS (PT-BR principal · EN · ES)
   Textos em português ficam no HTML; EN/ES ficam em js/i18n.js.
   ========================================================================== */
const LANGUAGES = {
    pt: { html: 'pt-BR', label: 'PT' },
    en: { html: 'en', label: 'EN' },
    es: { html: 'es', label: 'ES' }
};
const DEFAULT_LANG = 'pt';
const LANG_STORAGE_KEY = 'pulse-lang';

let currentLang = DEFAULT_LANG;
const originalHTML = new Map();   // elemento → HTML original (português)
const originalAttrs = new Map();  // elemento → { atributo: valor original }
const originalMeta = {};

/** Texto traduzido de uma chave (cai para o português se faltar). */
function t(key) {
    const dict = TRANSLATIONS[currentLang] || {};
    return dict[key] ?? TRANSLATIONS.pt[key] ?? key;
}

/** "aria-label:chave; alt:outra" → [['aria-label', 'chave'], ['alt', 'outra']] */
const parseAttrMap = (element) => element.dataset.i18nAttr
    .split(';')
    .map((pair) => pair.split(':').map((part) => part.trim()))
    .filter(([attr, key]) => attr && key);

function applyLanguage(lang) {
    currentLang = LANGUAGES[lang] ? lang : DEFAULT_LANG;
    const dict = currentLang === DEFAULT_LANG ? {} : TRANSLATIONS[currentLang];

    $$('[data-i18n]').forEach((element) => {
        const html = dict[element.dataset.i18n] ?? originalHTML.get(element);
        if (element.innerHTML !== html) element.innerHTML = html;
    });

    $$('[data-i18n-attr]').forEach((element) => {
        parseAttrMap(element).forEach(([attr, key]) => {
            element.setAttribute(attr, dict[key] ?? originalAttrs.get(element)[attr]);
        });
    });

    document.documentElement.lang = LANGUAGES[currentLang].html;
    document.title = dict['meta.title'] ?? originalMeta.title;
    $('meta[name="description"]').content = dict['meta.description'] ?? originalMeta.description;

    try { localStorage.setItem(LANG_STORAGE_KEY, currentLang); } catch { /* modo privado */ }

    // Avisa os outros módulos (palavras do impacto, formulário, links…)
    document.dispatchEvent(new CustomEvent('pulse:language', { detail: { lang: currentLang } }));
}

function initI18n() {
    // Guarda os textos originais em português antes de qualquer alteração
    $$('[data-i18n]').forEach((element) => originalHTML.set(element, element.innerHTML));
    $$('[data-i18n-attr]').forEach((element) => {
        const attrs = {};
        parseAttrMap(element).forEach(([attr]) => { attrs[attr] = element.getAttribute(attr) ?? ''; });
        originalAttrs.set(element, attrs);
    });
    originalMeta.title = document.title;
    originalMeta.description = $('meta[name="description"]').content;

    // Seletor de idioma
    const switcher = $('[data-lang-switch]');
    const toggle = $('.lang__toggle', switcher);
    const current = $('.lang__current', switcher);
    const options = $$('[data-lang-option]', switcher);

    const setOpen = (open) => {
        switcher.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
    };

    toggle.addEventListener('click', () => setOpen(!switcher.classList.contains('is-open')));

    options.forEach((option) => option.addEventListener('click', () => {
        applyLanguage(option.dataset.langOption);
        setOpen(false);
        toggle.focus();
    }));

    document.addEventListener('click', (event) => {
        if (!switcher.contains(event.target)) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && switcher.classList.contains('is-open')) {
            setOpen(false);
            toggle.focus();
        }
    });

    document.addEventListener('pulse:language', () => {
        current.textContent = LANGUAGES[currentLang].label;
        options.forEach((option) => {
            option.setAttribute('aria-pressed', String(option.dataset.langOption === currentLang));
        });
    });

    // Idioma salvo da última visita (padrão: português)
    let saved = DEFAULT_LANG;
    try { saved = localStorage.getItem(LANG_STORAGE_KEY) || DEFAULT_LANG; } catch { /* modo privado */ }
    if (saved !== DEFAULT_LANG) applyLanguage(saved);
}


/* ==========================================================================
   PRELOADER
   ========================================================================== */
function initPreloader() {
    const minTime = prefersReducedMotion ? 0 : 600;
    const startedAt = performance.now();
    let done = false;

    const finish = () => {
        if (done) return;
        done = true;
        const wait = Math.max(0, minTime - (performance.now() - startedAt));
        setTimeout(() => {
            document.body.classList.remove('is-loading');
            // Pequeno atraso para a entrada do Hero acontecer com o preloader saindo
            requestAnimationFrame(() => document.body.classList.add('is-loaded'));
        }, wait);
    };

    // Libera a página assim que o essencial do topo está pronto (imagem do Hero + fontes),
    // sem esperar todas as imagens do site carregarem.
    const heroImage = $('.hero__character img');
    const heroReady = heroImage?.decode ? heroImage.decode().catch(() => {}) : Promise.resolve();
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.all([heroReady, fontsReady]).then(finish);

    // Segurança: nunca prender o usuário no preloader
    setTimeout(finish, 2500);
}


/* ==========================================================================
   MENU (Expanding Label + fullscreen mobile)
   ========================================================================== */
function initMenu() {
    const toggle = $('.menu-toggle');
    const nav = $('#nav');
    const links = $$('.nav__link');
    const header = $('.header');

    const setOpen = (open) => {
        nav.classList.toggle('is-open', open);
        document.body.classList.toggle('menu-open', open);
        // Com o menu aberto, o Tab não "escapa" para o conteúdo que está por trás
        $$('main, footer, .skip-link').forEach((element) => { element.inert = open; });
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', t(open ? 'menu.close' : 'menu.open'));
        if (open) links[0].focus({ preventScroll: true });
    };

    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && nav.classList.contains('is-open')) {
            setOpen(false);
            toggle.focus();
        }
    });

    links.forEach((link) => link.addEventListener('click', () => {
        if (nav.classList.contains('is-open')) setOpen(false);
    }));

    const updateToggleLabel = () => {
        toggle.setAttribute('aria-label', t(nav.classList.contains('is-open') ? 'menu.close' : 'menu.open'));
    };
    updateToggleLabel(); // o idioma salvo já foi aplicado por initI18n()
    document.addEventListener('pulse:language', updateToggleLabel);

    // Fecha o menu fullscreen se a tela for redimensionada para desktop
    window.matchMedia('(min-width: 1200px)').addEventListener('change', (event) => {
        if (event.matches) setOpen(false);
    });

    // Header com fundo após rolar
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Link ativo conforme a seção visível
    const sections = links
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((link) => {
                const isActive = link.getAttribute('href') === `#${entry.target.id}`;
                link.classList.toggle('is-active', isActive);
                if (isActive) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach((section) => observer.observe(section));

    // Desktop: "pílula" que desliza até o item em hover/ativo
    const list = $('.nav__list');
    const indicator = document.createElement('span');
    indicator.className = 'nav__indicator';
    indicator.setAttribute('aria-hidden', 'true');
    list.prepend(indicator);

    const moveIndicator = (link) => {
        if (!link) {
            indicator.style.opacity = '0';
            return;
        }
        indicator.style.width = `${link.offsetWidth}px`;
        indicator.style.transform = `translateX(${link.offsetLeft}px)`;
        indicator.style.opacity = '1';
    };
    const toActive = () => {
        if (list.matches(':hover')) return; // não "rouba" o hover durante a rolagem
        moveIndicator($('.nav__link.is-active'));
    };

    links.forEach((link) => {
        link.addEventListener('mouseenter', () => moveIndicator(link));
        link.addEventListener('focus', () => moveIndicator(link));
    });
    list.addEventListener('mouseleave', () => moveIndicator($('.nav__link.is-active')));
    new MutationObserver(toActive).observe(list, { subtree: true, attributeFilter: ['class'] });
    window.addEventListener('resize', toActive);
    document.addEventListener('pulse:language', () => requestAnimationFrame(toActive));
    document.fonts?.ready.then(toActive);
}


/* ==========================================================================
   BOTÕES MAGNÉTICOS
   ========================================================================== */
function initMagnetic() {
    if (!hasFinePointer || prefersReducedMotion) return;

    $$('[data-magnetic]').forEach((element) => {
        const strength = 0.3;

        element.addEventListener('pointermove', (event) => {
            const rect = element.getBoundingClientRect();
            const x = event.clientX - (rect.left + rect.width / 2);
            const y = event.clientY - (rect.top + rect.height / 2);
            element.style.transform = `translate3d(${x * strength}px, ${y * strength}px, 0)`;
        });

        element.addEventListener('pointerleave', () => {
            element.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
            element.style.transform = '';
            setTimeout(() => { element.style.transition = ''; }, 600);
        });
    });
}


/* ==========================================================================
   SMOOTH SCROLL
   ========================================================================== */
function initSmoothScroll() {
    $$('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (event) => {
            const id = anchor.getAttribute('href');
            // Links que viraram WhatsApp (https://wa.me/…) seguem o caminho normal
            if (!id.startsWith('#') || id.length < 2) return;

            const target = document.querySelector(id);
            if (!target) return;

            event.preventDefault();
            const headerHeight = $('.header').offsetHeight;
            const top = target.getBoundingClientRect().top + window.scrollY - (id === '#inicio' ? 0 : headerHeight * 0.5);

            window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });

            // Acessibilidade: move o foco para a seção de destino
            if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
            history.replaceState(null, '', id);
        });
    });
}


/* ==========================================================================
   HERO — partículas (canvas) e parallax com o mouse
   ========================================================================== */
function initHeroParticles() {
    const canvas = $('.hero__particles');
    if (!canvas || prefersReducedMotion) return;

    // Aparelhos modestos ou economia de dados: sem partículas (o Hero continua com
    // os brilhos e a onda em CSS). Poupa bateria e deixa a rolagem mais fluida.
    const saveData = navigator.connection?.saveData === true;
    const lowCores = (navigator.hardwareConcurrency || 8) <= 4;
    const lowMemory = (navigator.deviceMemory || 8) <= 4;
    const isSmallScreen = window.matchMedia('(max-width: 767px)').matches;
    if (saveData || (isSmallScreen && (lowCores || lowMemory))) return;

    const ctx = canvas.getContext('2d');
    const colors = ['255, 29, 184', '123, 32, 211', '217, 0, 168', '255, 255, 255'];

    // Cada cor vira um "sprite" com brilho desenhado UMA vez; a cada quadro só copiamos
    // a imagem (bem mais leve que usar shadowBlur em todas as partículas).
    const SPRITE = 64;
    const sprites = Object.fromEntries(colors.map((color) => {
        const sprite = document.createElement('canvas');
        sprite.width = sprite.height = SPRITE;
        const sctx = sprite.getContext('2d');
        const half = SPRITE / 2;
        const glow = sctx.createRadialGradient(half, half, 0, half, half, half);
        glow.addColorStop(0, `rgba(${color}, 1)`);
        glow.addColorStop(0.16, `rgba(${color}, 1)`);
        glow.addColorStop(0.3, `rgba(${color}, 0.45)`);
        glow.addColorStop(1, `rgba(${color}, 0)`);
        sctx.fillStyle = glow;
        sctx.fillRect(0, 0, SPRITE, SPRITE);
        return [color, sprite];
    }));
    let particles = [];
    let width = 0;
    let height = 0;

    const resize = () => {
        width = canvas.offsetWidth;
        height = canvas.offsetHeight;
        // Partículas são pontos de luz desfocados: no celular, resolução 1x basta
        const dpr = width < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = width < 768 ? 28 : 75;
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            r: Math.random() * 1.6 + 0.4,
            vy: -(Math.random() * 0.35 + 0.08),
            vx: (Math.random() - 0.5) * 0.15,
            alpha: Math.random() * 0.6 + 0.2,
            color: colors[Math.floor(Math.random() * colors.length)]
        }));
    };

    const draw = () => {
        ctx.clearRect(0, 0, width, height);

        particles.forEach((p) => {
            p.x += p.vx + mouse.x * 0.15;
            p.y += p.vy;
            if (p.y < -10) { p.y = height + 10; p.x = Math.random() * width; }
            if (p.x < -10) p.x = width + 10;
            if (p.x > width + 10) p.x = -10;

            const size = p.r * 6.25; // núcleo ≈ p.r, halo ≈ 3× o raio
            ctx.globalAlpha = p.alpha;
            ctx.drawImage(sprites[p.color], p.x - size / 2, p.y - size / 2, size, size);
        });
        ctx.globalAlpha = 1;

        return true;
    };

    const loop = createLoop(draw);

    resize();
    // No celular a barra de endereço some/aparece ao rolar e dispara "resize":
    // só recria as partículas quando a LARGURA muda (evita o "pulo" na tela)
    let lastWidth = window.innerWidth;
    window.addEventListener('resize', () => {
        if (window.innerWidth === lastWidth) return;
        lastWidth = window.innerWidth;
        resize();
    });

    // Só anima enquanto o Hero está visível
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? loop.start() : loop.stop()))
        .observe(canvas);
}

function initHeroParallax() {
    if (!hasFinePointer || prefersReducedMotion) return;

    const layers = $$('.hero [data-depth]');
    const hero = $('.hero');
    const current = { x: 0, y: 0 };
    let visible = true;

    // Anima só com o Hero na tela e pausa quando as camadas alcançam o mouse
    const loop = createLoop(() => {
        current.x = lerp(current.x, mouse.x, 0.06);
        current.y = lerp(current.y, mouse.y, 0.06);
        layers.forEach((layer) => {
            const depth = parseFloat(layer.dataset.depth);
            layer.style.transform = `translate3d(${current.x * depth * -40}px, ${current.y * depth * -30}px, 0)`;
        });
        return Math.abs(mouse.x - current.x) + Math.abs(mouse.y - current.y) > 0.001;
    });

    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) loop.start(); else loop.stop();
    }).observe(hero);

    window.addEventListener('pointermove', () => { if (visible) loop.start(); }, { passive: true });
}


/* ==========================================================================
   PARALLAX NO SCROLL
   - símbolo da seção Sobre e mídias dos projetos
   (o conteúdo aparece todo de uma vez; aqui é só profundidade)
   ========================================================================== */
function initScrollParallax() {
    if (prefersReducedMotion) return;

    const parallaxItems = $$('[data-parallax]');
    const parallaxMedia = $$('[data-parallax-media]');
    let ticking = false;

    const update = () => {
        // Parallax vertical genérico
        parallaxItems.forEach((item) => {
            const rect = item.getBoundingClientRect();
            const center = rect.top + rect.height / 2 - window.innerHeight / 2;
            item.style.transform = `translate3d(0, ${center * parseFloat(item.dataset.parallax)}px, 0)`;
        });

        // Mídias dos projetos deslizam dentro da máscara
        parallaxMedia.forEach((media) => {
            const progress = getProgress(media.parentElement);
            media.style.transform = `translate3d(0, ${(progress - 0.5) * -12}%, 0)`;
        });

        ticking = false;
    };

    const requestUpdate = () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(update);
        }
    };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
}


/* ==========================================================================
   SERVIÇOS — prévia que acompanha o mouse
   ========================================================================== */
function initServices() {
    if (!hasFinePointer || prefersReducedMotion) return;

    const preview = $('.service-preview');
    const inner = $('.service-preview__inner', preview);
    const label = $('.service-preview__label', preview);
    // Gradientes da prévia (repetem em ciclo se houver mais serviços)
    const backgrounds = [
        'linear-gradient(135deg, #7B20D3, #D900A8)',
        'linear-gradient(160deg, #3A0B55, #FF1DB8)',
        'linear-gradient(135deg, #D900A8, #FF1DB8 60%, #7B20D3)',
        'linear-gradient(200deg, #7B20D3, #3A0B55 60%, #D900A8)'
    ];
    const position = { x: 0, y: 0 };
    let active = false;

    // Segue o mouse só enquanto a prévia está ativa
    const loop = createLoop(() => {
        position.x = lerp(position.x, mouse.clientX + 140, 0.12);
        position.y = lerp(position.y, mouse.clientY, 0.12);
        preview.style.transform = `translate3d(${position.x}px, ${position.y}px, 0)`;
        return active;
    });

    $$('.service').forEach((service) => {
        service.addEventListener('pointerenter', () => {
            const id = Number(service.dataset.service);
            inner.style.setProperty('--preview-bg', backgrounds[(id - 1) % backgrounds.length]);
            label.textContent = String(id).padStart(2, '0');
            if (!preview.classList.contains('is-visible')) {
                // Surge já na posição do mouse (sem "voar" de onde estava)
                position.x = mouse.clientX + 140;
                position.y = mouse.clientY;
            }
            preview.classList.add('is-visible');
            active = true;
            loop.start();
        });
        service.addEventListener('pointerleave', () => {
            preview.classList.remove('is-visible');
            active = false;
        });
    });
}


/* ==========================================================================
   MASCOTE — acompanha o mouse e o scroll
   ========================================================================== */
function initAvatar() {
    const figure = $('.avatar__figure');
    if (!figure || prefersReducedMotion) return;

    const section = $('.avatar');
    const tilt = { x: 0, y: 0 };
    let visible = false;

    // Anima só com a seção na tela; pausa quando a inclinação alcança o mouse
    // e volta a rodar ao mover o mouse ou rolar a página
    const loop = createLoop(() => {
        const scroll = (getProgress(section) - 0.5) * -60;
        const targetX = hasFinePointer ? mouse.x : 0;
        const targetY = hasFinePointer ? mouse.y : 0;
        tilt.x = lerp(tilt.x, targetX, 0.06);
        tilt.y = lerp(tilt.y, targetY, 0.06);
        figure.style.transform =
            `perspective(1000px) translate3d(${tilt.x * 14}px, ${scroll}px, 0) rotateY(${tilt.x * 10}deg) rotateX(${tilt.y * -6}deg)`;
        return Math.abs(targetX - tilt.x) + Math.abs(targetY - tilt.y) > 0.001;
    });

    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) loop.start(); else loop.stop();
    }).observe(section);

    const wake = () => { if (visible) loop.start(); };
    window.addEventListener('scroll', wake, { passive: true });
    if (hasFinePointer) window.addEventListener('pointermove', wake, { passive: true });
}


/* ==========================================================================
   PORTFÓLIO — filtro por serviço
   ========================================================================== */
function initProjectsFilter() {
    const buttons = $$('[data-filter]');
    const grid = $('.projects__grid');
    const projects = $$('.project', grid);

    buttons.forEach((button) => button.addEventListener('click', () => {
        const filter = button.dataset.filter;

        buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
        grid.classList.toggle('is-filtered', filter !== 'all');
        projects.forEach((project) => {
            project.hidden = filter !== 'all' && project.dataset.category !== filter;
        });
    }));
}


/* ==========================================================================
   PILARES (Por que Pulse?) — brilho que segue o mouse + inclinação 3D
   ========================================================================== */
function initPillars() {
    if (!hasFinePointer || prefersReducedMotion) return;

    $$('.pillar').forEach((pillar) => {
        pillar.addEventListener('pointermove', (event) => {
            const rect = pillar.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width;   // 0 → 1
            const y = (event.clientY - rect.top) / rect.height;   // 0 → 1
            pillar.style.setProperty('--mx', `${x * 100}%`);
            pillar.style.setProperty('--my', `${y * 100}%`);
            pillar.style.setProperty('--ry', `${(x - 0.5) * 10}deg`);
            pillar.style.setProperty('--rx', `${(0.5 - y) * 10}deg`);
        });

        pillar.addEventListener('pointerleave', () => {
            pillar.style.setProperty('--rx', '0deg');
            pillar.style.setProperty('--ry', '0deg');
        });
    });
}


/* ==========================================================================
   LINKS (Instagram e WhatsApp a partir do CONFIG)
   ========================================================================== */
function getWhatsAppUrl(message = t('wa.message')) {
    const number = CONFIG.whatsapp.replace(/\D/g, '');
    if (!number) return '';
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function updateLinks() {
    $$('[data-instagram]').forEach((link) => { link.href = CONFIG.instagram; });

    if (CONFIG.email) {
        const subject = encodeURIComponent(t('mail.subject'));
        $$('[data-email-link]').forEach((link) => { link.href = `mailto:${CONFIG.email}?subject=${subject}`; });
    }

    const whatsappUrl = getWhatsAppUrl();
    if (!whatsappUrl) return; // Sem número: os links continuam levando ao formulário (#contato)

    $$('[data-whatsapp-link]').forEach((link) => {
        link.href = whatsappUrl;
        link.target = '_blank';
        link.rel = 'noopener';
    });
}

function initLinks() {
    updateLinks();
    // A mensagem do WhatsApp muda conforme o idioma
    document.addEventListener('pulse:language', updateLinks);

    // Toda conversa iniciada no WhatsApp conta como contato (Analytics/Pixel, se ativos)
    document.addEventListener('click', (event) => {
        if (event.target.closest('a[href^="https://wa.me/"]')) trackLead('whatsapp');
    });
}


/* ==========================================================================
   SERVIÇOS — cada serviço abre o WhatsApp com a mensagem pronta
   ========================================================================== */
/** Título do serviço em texto simples ("Desenvolvimento<br>de Logo" → "Desenvolvimento de Logo"). */
const serviceName = (service) => {
    const title = $('.service__title', service).cloneNode(true);
    title.querySelectorAll('br').forEach((br) => br.replaceWith(' '));
    return title.textContent.replace(/\s+/g, ' ').trim();
};

function initServiceLinks() {
    const update = () => {
        $$('.service').forEach((service) => {
            const link = $('[data-service-link]', service);
            const name = serviceName(service);
            link.setAttribute('aria-label', t('svc.cta').replace('{service}', name));
            const url = getWhatsAppUrl(t('wa.service').replace('{service}', name));
            if (!url) return; // sem número: continua levando ao formulário
            link.href = url;
            link.target = '_blank';
            link.rel = 'noopener';
        });
    };
    update();
    document.addEventListener('pulse:language', update);
}


/* ==========================================================================
   WHATSAPP FLUTUANTE — aparece depois do Hero e some no contato/rodapé
   ========================================================================== */
function initWhatsAppFloat() {
    const button = $('.wa-float');
    if (!button) return;

    const hero = $('.hero');
    const hideZones = [$('#contato'), $('.footer')].filter(Boolean);
    const state = { pastHero: false, inHideZone: new Set() };

    const render = () => {
        button.classList.toggle('is-visible', state.pastHero && state.inHideZone.size === 0);
    };

    new IntersectionObserver(([entry]) => {
        state.pastHero = !entry.isIntersecting;
        render();
    }, { rootMargin: '0px 0px -40% 0px' }).observe(hero);

    // No contato e no rodapé o botão sairia por cima do formulário/links
    const zoneObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) state.inHideZone.add(entry.target);
            else state.inHideZone.delete(entry.target);
        });
        render();
    }, { rootMargin: '0px 0px -25% 0px' });
    hideZones.forEach((zone) => zoneObserver.observe(zone));
}


/* ==========================================================================
   COOKIES (LGPD) + MEDIÇÃO (Google Analytics 4 e Meta Pixel)
   Nada é carregado antes de a pessoa aceitar. A escolha fica salva no navegador
   e pode ser revista em "Preferências de cookies", no rodapé.
   ========================================================================== */
const CONSENT_KEY = 'pulse-consent';
const hasAnalytics = () => Boolean(CONFIG.analytics.ga4 || CONFIG.analytics.metaPixel);
let trackingLoaded = false;

function loadScript(src) {
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.append(script);
}

function loadTracking() {
    if (trackingLoaded) return;
    trackingLoaded = true;
    const { ga4, metaPixel } = CONFIG.analytics;

    if (ga4) {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function gtag() { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', ga4); // o GA4 já anonimiza o IP por padrão
        loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`);
    }

    if (metaPixel) {
        // Código oficial do Meta Pixel (versão legível)
        const fbq = function fbq() {
            if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
            else fbq.queue.push(arguments);
        };
        fbq.push = fbq;
        fbq.loaded = true;
        fbq.version = '2.0';
        fbq.queue = [];
        window.fbq = window._fbq = fbq;
        loadScript('https://connect.facebook.net/en_US/fbevents.js');
        window.fbq('init', metaPixel);
        window.fbq('track', 'PageView');
    }
}

/** Registra um contato (lead) nas ferramentas ativas. channel: whatsapp | email | form */
function trackLead(channel) {
    if (!trackingLoaded) return;
    window.gtag?.('event', 'generate_lead', { method: channel });
    window.fbq?.('track', 'Contact', { content_name: channel });
}

function initConsent() {
    const banner = $('.consent');
    const settings = $('[data-cookie-settings]');
    if (!banner || !hasAnalytics()) return; // sem ferramentas configuradas: sem aviso

    let saved = null;
    try { saved = localStorage.getItem(CONSENT_KEY); } catch { /* modo privado */ }

    const show = () => {
        banner.hidden = false;
        document.body.classList.add('has-consent');
    };
    const hide = () => {
        banner.hidden = true;
        document.body.classList.remove('has-consent');
    };

    $$('[data-consent]', banner).forEach((button) => button.addEventListener('click', () => {
        const choice = button.dataset.consent; // granted | denied
        try { localStorage.setItem(CONSENT_KEY, choice); } catch { /* modo privado */ }
        hide();
        if (choice === 'granted') loadTracking();
        // Se a pessoa retirar o consentimento, recarrega para descarregar as ferramentas
        else if (trackingLoaded) window.location.reload();
    }));

    settings.hidden = false;
    settings.addEventListener('click', show);

    if (saved === 'granted') loadTracking();
    else if (saved !== 'denied') setTimeout(show, 1200); // aparece depois da entrada do site
}


/* ==========================================================================
   FORMULÁRIO — validação e envio
   ========================================================================== */
function initForm() {
    const form = $('#contact-form');
    if (!form) return;

    const status = $('.form__status', form);
    const phoneInput = $('#whatsapp', form);

    const rules = {
        nome: (value) => (value.trim().length >= 2 ? '' : t('form.err.name')),
        email: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? '' : t('form.err.email')),
        whatsapp: (value) => {
            const digits = value.replace(/\D/g, '');
            return digits.length >= 10 && digits.length <= 13 ? '' : t('form.err.phone');
        },
        mensagem: (value) => (value.trim().length >= 10 ? '' : t('form.err.message'))
    };

    const validateField = (input) => {
        const rule = rules[input.name];
        if (!rule) return true;
        const message = rule(input.value);
        const field = input.closest('.field');
        field.classList.toggle('is-invalid', Boolean(message));
        $('.field__error', field).textContent = message;
        input.setAttribute('aria-invalid', String(Boolean(message)));
        return !message;
    };

    // Máscara de telefone:
    // - Brasil (padrão): (11) 99999-9999 → até 11 dígitos
    // - Começando com "+": número internacional livre (+55 34 99999-9999, +1 …) → até 13 dígitos
    // A validação (rules.whatsapp) aceita de 10 a 13 dígitos, cobrindo os dois casos.
    phoneInput.addEventListener('input', () => {
        if (phoneInput.value.trim().startsWith('+')) {
            let count = 0;
            const international = [...phoneInput.value.trim().slice(1).replace(/[^\d\s()-]/g, '')]
                .filter((char) => !/\d/.test(char) || ++count <= 13)
                .join('');
            phoneInput.value = `+${international}`;
            return;
        }
        const digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
        let masked = digits;
        if (digits.length > 2) masked = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
        if (digits.length > 7) masked = `(${digits.slice(0, 2)}) ${digits.slice(2, digits.length - 4)}-${digits.slice(-4)}`;
        phoneInput.value = masked;
    });

    $$('.field__input', form).forEach((input) => {
        input.addEventListener('blur', () => { if (input.value) validateField(input); });
        input.addEventListener('input', () => {
            if (input.closest('.field').classList.contains('is-invalid')) validateField(input);
        });
    });

    const setStatus = (message, type = '') => {
        status.textContent = message;
        status.className = `form__status${type ? ` is-${type}` : ''}`;
    };

    // Troca de idioma: atualiza mensagens de erro já exibidas
    document.addEventListener('pulse:language', () => {
        $$('.field.is-invalid .field__input', form).forEach(validateField);
        setStatus('');
    });

    // Dois botões de envio: data-channel="whatsapp" ou data-channel="email"
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const channel = event.submitter?.dataset.channel || 'whatsapp';

        const inputs = $$('.field__input', form);
        const results = inputs.map(validateField);
        const firstInvalid = inputs[results.indexOf(false)];
        if (firstInvalid) {
            firstInvalid.focus();
            setStatus(t('form.check'), 'error');
            return;
        }

        const data = Object.fromEntries(new FormData(form));

        // Anti-spam: o campo invisível "botcheck" só é marcado por robôs
        if (data.botcheck) return;
        delete data.botcheck;

        // Sem await antes daqui: o navegador só permite abrir a nova aba durante o clique
        const sent = sendForm(data, channel);
        if (sent) {
            saveLead(data, channel); // registro em segundo plano (Web3Forms)
            trackLead(channel);
        }
        setStatus(t(sent ? (channel === 'email' ? 'form.doneMail' : 'form.doneWa') : 'form.error'), sent ? 'success' : 'error');
    });
}

/**
 * Envio do formulário pelo canal escolhido:
 * - whatsapp → abre a conversa no WhatsApp com a mensagem pronta
 * - email    → abre o programa de e-mail (mailto) com assunto e corpo preenchidos
 * Os dados do formulário são mantidos, caso a pessoa volte sem enviar.
 */
function sendForm(data, channel) {
    const summary =
        `${t('wa.message')}\n\n` +
        `${t('sum.name')}: ${data.nome}\n${t('sum.company')}: ${data.empresa || '-'}\n` +
        `${t('sum.email')}: ${data.email}\nWhatsApp: ${data.whatsapp}\n\n${t('sum.project')}: ${data.mensagem}`;

    if (channel === 'email' && CONFIG.email) {
        const subject = encodeURIComponent(`${t('mail.subject')} — ${data.nome}`);
        window.location.href = `mailto:${CONFIG.email}?subject=${subject}&body=${encodeURIComponent(summary)}`;
        return true;
    }

    const whatsappUrl = getWhatsAppUrl(summary);
    if (channel === 'whatsapp' && whatsappUrl) {
        window.open(whatsappUrl, '_blank', 'noopener');
        return true;
    }

    return false;
}

/**
 * Guarda uma cópia do contato no Web3Forms (chega no e-mail da Pulse).
 * Roda em segundo plano: mesmo que a pessoa feche o WhatsApp sem enviar,
 * o contato não se perde. "keepalive" garante o envio ao trocar de página.
 */
function saveLead(data, channel) {
    if (!CONFIG.web3formsKey) return;

    fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        keepalive: true,
        body: JSON.stringify({
            access_key: CONFIG.web3formsKey,
            subject: `Novo contato pelo site — ${data.nome}`,
            from_name: 'Site Pulse Criative MKT',
            replyto: data.email,
            Nome: data.nome,
            Empresa: data.empresa || '-',
            'E-mail': data.email,
            WhatsApp: data.whatsapp,
            Mensagem: data.mensagem,
            'Canal escolhido': channel === 'email' ? 'E-mail' : 'WhatsApp',
            Idioma: currentLang.toUpperCase()
        })
    }).catch(() => { /* sem conexão: o contato segue pelo WhatsApp/e-mail */ });
}


/* ==========================================================================
   EASTER EGG
   - Hover no logo: o símbolo pulsa como batimento (CSS)
   - 5 cliques rápidos no logo/PULSE do rodapé: o mascote dança
   ========================================================================== */
function initEasterEgg() {
    const triggers = $$('[data-logo]');
    const figure = $('.avatar__figure');
    let clicks = 0;
    let timer;

    triggers.forEach((trigger) => {
        trigger.addEventListener('click', (event) => {
            clicks += 1;
            clearTimeout(timer);
            timer = setTimeout(() => { clicks = 0; }, 1200);

            if (clicks < 5) return;
            clicks = 0;
            event.preventDefault();

            $('#mascote').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
            toast(t('egg.toast'));

            setTimeout(() => {
                figure.classList.remove('is-dancing');
                void figure.offsetWidth; // reinicia a animação
                figure.classList.add('is-dancing');
            }, 700);
        });
    });

    figure.addEventListener('animationend', () => figure.classList.remove('is-dancing'));
}


/* ==========================================================================
   INIT
   ========================================================================== */
initI18n();      // primeiro: guarda os textos originais antes dos outros módulos
initPreloader();
initMenu();
initMagnetic();
initSmoothScroll();
initHeroParticles();
initHeroParallax();
initScrollParallax();
initServices();
initAvatar();
initProjectsFilter();
initPillars();
initLinks();
initServiceLinks();
initWhatsAppFloat();
initConsent();
initForm();
initEasterEgg();
