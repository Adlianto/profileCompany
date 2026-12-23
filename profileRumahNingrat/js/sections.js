// Below-the-fold interactive sections (Keunggulan, Liquid Caret, Halftone Footer)
// Loaded lazily via dynamic import() when user scrolls near each section

export function initKeunggulanSection() {
    const section = document.getElementById('keunggulan');
    if (!section) return;

    const items = section.querySelectorAll('.reveal-item');
    const images = section.querySelectorAll('.reveal-img');
    const descEl = document.getElementById('revealDesc');
    const metaEl = document.getElementById('revealMeta');

    const details = [
        {
            desc: 'Hunian langsung siap ditempati sejak serah terima. Pagar depan sudah termasuk tanpa biaya tambahan maupun repot renovasi awal.',
        },
        {
            desc: 'Privasi keluarga lebih terjaga dengan tembok pembatas belakang penuh yang sudah dibangun di setiap pembelian unit.',
        },
        {
            desc: 'Penjagaan security aktif setiap hari dengan one gate system. Penghuni dapat memantau Live CCTV kawasan kapan saja dari ponsel.',
        },
        {
            desc: 'Akses tombol SOS darurat, pantau CCTV blok, transaksi di marketplace warga, dan layanan kawasan dalam satu aplikasi terpadu.',
        },
    ];

    let activeIndex = 0;
    let zCounter = 2;

    const activateItem = (index) => {
        if (index === activeIndex || !images[index]) return;
        const prevImg = images[activeIndex];
        activeIndex = index;
        zCounter += 1;

        items.forEach((item, i) => {
            const isAct = i === index;
            item.classList.toggle('is-active', isAct);
            item.setAttribute('aria-selected', String(isAct));
        });
        const panelEl = document.getElementById('keunggulan-panel');
        if (panelEl) panelEl.setAttribute('aria-labelledby', `keunggulan-tab-${index}`);

        const nextImg = images[index];
        gsap.killTweensOf(nextImg);
        gsap.set(nextImg, {
            zIndex: zCounter,
            opacity: 1,
            scale: 1.06,
            clipPath: 'inset(100% 0% 0% 0%)',
        });
        gsap.to(nextImg, {
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.6,
            ease: 'expo.out',
            onComplete: () => {
                images.forEach((img, i) => {
                    if (i !== activeIndex) {
                        gsap.set(img, { opacity: 0, zIndex: 1 });
                    }
                });
            },
        });

        if (descEl && details[index]) {
            gsap.killTweensOf([descEl, metaEl]);
            descEl.textContent = details[index].desc;
            if (metaEl) metaEl.innerHTML = details[index].meta;

            gsap.fromTo(
                [descEl, metaEl],
                { y: 8, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.4, stagger: 0.04, ease: 'power3.out' }
            );
        }
    };

    items.forEach((item, idx) => {
        item.addEventListener('mouseenter', () => activateItem(idx));
        item.addEventListener('click', () => activateItem(idx));
        item.addEventListener('focus', () => activateItem(idx));
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                activateItem(idx);
            }
        });
    });

    gsap.from('.keunggulan-head > *', {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: {
            trigger: '.keunggulan-head',
            start: 'top 82%',
            once: true,
        },
    });

    gsap.from('.reveal-media-box, .reveal-list-col', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'expo.out',
        scrollTrigger: {
            trigger: '.reveal-split',
            start: 'top 80%',
            once: true,
        },
    });

    gsap.from('.facility-intro, .facility-item', {
        y: 18,
        opacity: 0,
        duration: 0.75,
        stagger: 0.06,
        ease: 'expo.out',
        scrollTrigger: {
            trigger: '.facility-index',
            start: 'top 82%',
            once: true,
        },
    });
}

export function initLiquidCaret(options = {}) {
    const {
        color = '#125B9A',
        width = 3,
        flow = 1,
        trail = 1.8,
        neck = 0.7,
        blend = 'multiply',
    } = options;

    const root = document.getElementById('liquidCaretRoot');
    const overlay = document.getElementById('liquidCaretOverlay');
    const path = document.getElementById('liquidCaretPath');
    const twin = document.getElementById('liquidCaretTwin');
    const before = document.getElementById('liquidTwinBefore');
    const mark = document.getElementById('liquidTwinMark');
    const after = document.getElementById('liquidTwinAfter');

    if (!root || !overlay || !path || !twin || !before || !mark || !after || typeof gsap === 'undefined') return;

    const COPIED = [
        'fontFamily',
        'fontSize',
        'fontWeight',
        'fontStyle',
        'fontStretch',
        'fontKerning',
        'fontFeatureSettings',
        'letterSpacing',
        'wordSpacing',
        'lineHeight',
        'textIndent',
        'textTransform',
        'textAlign',
        'direction',
        'tabSize',
        'paddingTop',
        'paddingRight',
        'paddingBottom',
        'paddingLeft',
        'borderTopWidth',
        'borderRightWidth',
        'borderBottomWidth',
        'borderLeftWidth',
        'borderTopStyle',
        'borderRightStyle',
        'borderBottomStyle',
        'borderLeftStyle',
    ];

    Array.from(twin.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) node.remove();
    });

    const takes = (target) =>
        target instanceof HTMLTextAreaElement ||
        (target instanceof HTMLInputElement && target.selectionStart !== null);

    overlay.style.mixBlendMode = blend;
    path.setAttribute('fill', color);
    path.setAttribute('stroke', color);

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const head = { x: 0, y: 0, h: 0 };
    const tail = { x: 0, y: 0, h: 0 };
    const headGoal = { ...head };
    const tailGoal = { ...tail };
    let active = null;
    let isFirstPosition = true;

    const draw = () => {
        const gap =
            Math.hypot(head.x - headGoal.x, head.y - headGoal.y) +
            Math.hypot(tail.x - tailGoal.x, tail.y - tailGoal.y);
        const waist = ((head.h + tail.h) / 4) * (1 - Math.min(gap / 180, 1) * neck);
        const dx = head.x - tail.x;
        const dy = head.y - tail.y;
        const length = Math.hypot(dx, dy) || 1;
        const side = dx < 0 ? -1 : 1;
        const pinchX = ((dy * side) / length) * waist;
        const pinchY = ((-dx * side) / length) * waist;
        const midX = (head.x + tail.x) / 2;
        const midY = (head.y + tail.y) / 2;

        path.setAttribute('stroke-width', String(width + Math.min(gap / 180, 1) * 16));
        path.setAttribute(
            'd',
            `M${head.x} ${head.y - head.h / 2}Q${midX + pinchX} ${midY + pinchY} ${tail.x} ${tail.y - tail.h / 2}L${tail.x} ${tail.y + tail.h / 2}Q${midX - pinchX} ${midY - pinchY} ${head.x} ${head.y + head.h / 2}Z`
        );
    };

    const blink = gsap.fromTo(
        path,
        { opacity: 1 },
        {
            opacity: 0,
            duration: 0.06,
            ease: 'none',
            repeat: -1,
            yoyo: true,
            repeatDelay: 0.5,
            delay: 0.6,
            paused: true,
        }
    );

    let styleCache = new WeakMap();

    const getCachedStyle = (field) => {
        let cached = styleCache.get(field);
        if (!cached) {
            const cs = getComputedStyle(field);
            cached = {};
            for (const key of COPIED) {
                cached[key] = cs[key];
            }
            styleCache.set(field, cached);
        }
        return cached;
    };

    const copyFrom = (field) => {
        const style = getCachedStyle(field);
        for (const key of COPIED) {
            twin.style[key] = style[key];
        }
        twin.style.whiteSpace = field instanceof HTMLTextAreaElement ? 'pre-wrap' : 'pre';
        const borderX = (parseFloat(style.borderLeftWidth) || 0) + (parseFloat(style.borderRightWidth) || 0);
        twin.style.width = `${field.clientWidth + borderX}px`;
        return style;
    };

    const caretAt = (field, index, style) => {
        const text = field.type === 'password' ? '•'.repeat(field.value.length) : field.value;
        before.textContent = text.slice(0, index);
        after.textContent = text.slice(index);

        const box = field.getBoundingClientRect();
        const home = root.getBoundingClientRect();
        const padLeft = parseFloat(style.paddingLeft) || 0;
        const padRight = parseFloat(style.paddingRight) || 0;
        const padTop = parseFloat(style.paddingTop) || 0;
        const padBottom = parseFloat(style.paddingBottom) || 0;
        const boxLeft = box.left - home.left;
        const boxTop = box.top - home.top;
        const minX = boxLeft + field.clientLeft + padLeft;
        const maxX = boxLeft + field.clientLeft + field.clientWidth - padRight;

        const fontSize = parseFloat(style.fontSize) || 16;
        const lineH = parseFloat(style.lineHeight) || fontSize * 1.25;
        const rawMarkH = mark.offsetHeight || fontSize * 1.15;
        const h = Math.min(rawMarkH, fontSize * 1.2);

        let x;
        let y;

        if (field instanceof HTMLTextAreaElement) {
            if (text.length === 0) {
                x = minX;
                y = boxTop + field.clientTop + padTop + lineH / 2;
            } else {
                x = gsap.utils.clamp(minX, maxX, boxLeft + mark.offsetLeft - field.scrollLeft);
                y = boxTop + mark.offsetTop - field.scrollTop + rawMarkH / 2;
            }
        } else {
            const contentH = field.clientHeight - padTop - padBottom;
            y = boxTop + field.clientTop + padTop + contentH / 2;
            x =
                index === 0 && field.scrollLeft === 0
                    ? minX
                    : gsap.utils.clamp(minX, maxX, boxLeft + mark.offsetLeft - field.scrollLeft);
        }

        return { x, y, h };
    };

    const moveEdge = (edge, goal, to, pace, snap = false) => {
        const far = Math.hypot(to.x - edge.x, to.y - edge.y);
        Object.assign(goal, to);
        if (still || snap) {
            gsap.killTweensOf(edge);
            Object.assign(edge, to);
            return;
        }
        const seconds = flow * pace * gsap.utils.clamp(0.09, 0.6, 0.09 + far / 1000);
        gsap.to(edge, {
            x: to.x,
            y: to.y,
            duration: seconds,
            ease: 'expo.out',
            overwrite: 'auto',
            onUpdate: draw,
        });

        if (far > 60 || !edge.h) {
            gsap.to(edge, {
                keyframes: [
                    { h: to.h * (1 - neck * 0.85), duration: 0.09, ease: 'power2.out' },
                    {
                        h: to.h,
                        duration: seconds * 0.7 + 0.45,
                        delay: seconds * 0.3,
                        ease: 'elastic.out(1, 0.5)',
                    },
                ],
                overwrite: 'auto',
                onUpdate: draw,
            });
        } else {
            gsap.to(edge, { h: to.h, duration: seconds, overwrite: 'auto', onUpdate: draw });
        }
    };

    const update = () => {
        const field = active;
        if (!field || document.activeElement !== field) return;
        const style = copyFrom(field);
        const from = field.selectionStart ?? 0;
        const to = field.selectionEnd ?? from;
        const start = caretAt(field, from, style);
        const end = from === to ? start : caretAt(field, to, style);

        path.style.display = from !== to && field instanceof HTMLTextAreaElement ? 'none' : '';
        const backward = field.selectionDirection === 'backward';
        const snap = isFirstPosition;
        isFirstPosition = false;

        moveEdge(head, headGoal, backward ? start : end, 1, snap);
        moveEdge(tail, tailGoal, backward ? end : start, trail, snap);

        if (still || snap) draw();
        blink.pause(0);
        if (!still && from === to) blink.restart(true);
    };

    const measureSpan = document.createElement('span');
    measureSpan.style.cssText = `
        position: fixed;
        top: -9999px;
        left: -9999px;
        visibility: hidden;
        white-space: pre;
        pointer-events: none;
    `;
    document.body.appendChild(measureSpan);

    const syncInputWidth = (inp) => {
        const cs = getCachedStyle(inp);
        measureSpan.style.fontFamily = cs.fontFamily;
        measureSpan.style.fontSize = cs.fontSize;
        measureSpan.style.fontWeight = cs.fontWeight;
        measureSpan.style.fontStyle = cs.fontStyle;
        measureSpan.style.letterSpacing = cs.letterSpacing;

        const textToMeasure = inp.value.length > 0 ? inp.value : (inp.getAttribute('placeholder') || '');
        measureSpan.textContent = textToMeasure || ' ';

        const measuredWidth = measureSpan.getBoundingClientRect().width;
        inp.style.width = `${Math.ceil(measuredWidth + 4)}px`;
    };

    const notesEl = document.getElementById('liquidNotes');
    const syncNotesHeight = () => {
        if (!notesEl) return;
        notesEl.style.height = 'auto';
        notesEl.style.height = `${notesEl.scrollHeight}px`;
    };

    const inlineInputs = Array.from(root.querySelectorAll('.liquid-inline-input'));
    const syncAllFields = () => {
        styleCache = new WeakMap();
        inlineInputs.forEach(syncInputWidth);
        syncNotesHeight();
        update();
    };

    syncAllFields();
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(syncAllFields);
    }

    const onInput = ({ target }) => {
        if (target instanceof HTMLInputElement && target.classList.contains('liquid-inline-input')) {
            syncInputWidth(target);
        } else if (target === notesEl) {
            syncNotesHeight();
        }
        update();
    };

    let isSelectionListening = false;

    const onFocus = ({ target }) => {
        if (!takes(target)) return;
        const wasInactive = !active;
        active = target;
        active.style.caretColor = 'transparent';
        if (active instanceof HTMLInputElement) active.setAttribute('data-liquid-selection', '');
        path.style.display = '';
        if (!isSelectionListening) {
            document.addEventListener('selectionchange', update);
            isSelectionListening = true;
        }
        if (wasInactive) isFirstPosition = true;
        update();
    };

    const onBlur = () => {
        if (!active) return;
        active.style.caretColor = '';
        active.removeAttribute('data-liquid-selection');
        active = null;
        isFirstPosition = true;
        if (isSelectionListening) {
            document.removeEventListener('selectionchange', update);
            isSelectionListening = false;
        }
        blink.pause(0);
        path.style.display = 'none';
    };

    const ro = new ResizeObserver(syncAllFields);
    ro.observe(root);
    root.addEventListener('focusin', onFocus);
    root.addEventListener('focusout', onBlur);
    root.addEventListener('input', onInput);
    root.addEventListener('keyup', update);
    root.addEventListener('mouseup', update);
    root.addEventListener('scroll', update, true);
    path.style.display = 'none';

    if (root.contains(document.activeElement)) {
        onFocus({ target: document.activeElement });
    }

    const submitBtn = document.getElementById('liquidSubmitBtn');
    const statusEl = document.getElementById('liquidStatus');

    if (submitBtn && statusEl) {
        submitBtn.addEventListener('click', () => {
            const values = {};
            inlineInputs.forEach((inp) => {
                values[inp.dataset.field] = inp.value.trim();
            });
            const catatan = notesEl ? notesEl.value.trim() : '';

            if (!values.nama || !values.kontak) {
                statusEl.textContent = 'Isi dulu nama dan kontak (no. WA/email) ya.';
                return;
            }

            const messageLines = [
                `Halo Rumah Ningrat, nama saya ${values.nama}${values.kota ? ` dari ${values.kota}` : ''}.`,
                `Saya sedang mencari hunian di ${values.wilayah || 'kawasan Rumah Ningrat'}${values.skema ? ` dengan skema ${values.skema}` : ''}.`,
                `Kontak saya: ${values.kontak}.`,
                ...(catatan ? [`Catatan tambahan: ${catatan}`] : []),
            ];
            const waUrl = `https://wa.me/6281122887878?text=${encodeURIComponent(messageLines.join('\n'))}`;
            statusEl.textContent = `Membuka WhatsApp untuk ${values.nama}...`;
            window.open(waUrl, '_blank', 'noopener,noreferrer');
        });
    }
}

export function initInteractiveFooter() {
    const stage = document.getElementById('rnHalftoneStage');
    const canvas = document.getElementById('rnHalftoneCanvas');
    const clockEl = document.getElementById('rnFooterClock');
    const backTopBtn = document.getElementById('rnBackTop');
    const copyLive = document.getElementById('rnCopyLive');

    if (clockEl) {
        const updateClock = () => {
            try {
                const now = new Date();
                const timeStr = new Intl.DateTimeFormat('id-ID', {
                    timeZone: 'Asia/Jakarta',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                }).format(now);
                clockEl.textContent = `Cirebon, ID — ${timeStr} WIB`;
            } catch {
                clockEl.textContent = 'Cirebon, Jawa Barat';
            }
        };
        updateClock();
        setInterval(updateClock, 30000);
    }

    if (backTopBtn) {
        backTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    document.querySelectorAll('.rn-contact-link[data-copy]').forEach((link) => {
        const tag = link.querySelector('.rn-copy-tag');
        link.addEventListener('click', (e) => {
            const text = link.getAttribute('data-copy');
            if (!text || !navigator.clipboard) return;
            if (e.target === tag) {
                e.preventDefault();
                navigator.clipboard.writeText(text).then(() => {
                    link.classList.add('is-copied');
                    if (tag) tag.textContent = 'Tersalin!';
                    if (copyLive) copyLive.textContent = `${text} disalin ke clipboard.`;
                    setTimeout(() => {
                        link.classList.remove('is-copied');
                        if (tag) tag.textContent = 'Salin';
                    }, 1800);
                });
            }
        });
    });

    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { x: -9999, y: -9999, active: false };
    const ripples = [];
    let dots = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let isVisible = false;
    let rafId = 0;
    let time = 0;

    const buildGrid = () => {
        const rect = stage.getBoundingClientRect();
        width = Math.max(1, Math.floor(rect.width));
        height = Math.max(1, Math.floor(rect.height));
        dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const off = document.createElement('canvas');
        off.width = width;
        off.height = height;
        const octx = off.getContext('2d');

        const label = 'RUMAH NINGRAT';
        octx.clearRect(0, 0, width, height);
        octx.fillStyle = '#ffffff';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';

        let fontSize = Math.min(height * 0.72, width * 0.145);
        octx.font = `800 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
        const measured = octx.measureText(label).width;
        if (measured > width * 0.94) {
            fontSize *= (width * 0.94) / measured;
            octx.font = `800 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
        }
        octx.fillText(label, width / 2, height / 2 + fontSize * 0.03);

        const imgData = octx.getImageData(0, 0, width, height).data;
        const gap = width < 640 ? 7 : 10;
        const nextDots = [];

        for (let y = gap / 2; y < height; y += gap) {
            for (let x = gap / 2; x < width; x += gap) {
                const px = Math.min(width - 1, Math.floor(x));
                const py = Math.min(height - 1, Math.floor(y));
                const alpha = imgData[(py * width + px) * 4 + 3] / 255;
                const isLetter = alpha > 0.28;
                const baseR = isLetter ? gap * (0.28 + alpha * 0.12) : gap * 0.095;
                nextDots.push({
                    ox: x,
                    oy: y,
                    x,
                    y,
                    r: baseR,
                    baseR,
                    isLetter,
                    alpha,
                    glow: 0,
                });
            }
        }
        dots = nextDots;
        renderFrame(true);
    };

    const TWO_PI = Math.PI * 2;
    const ALPHA_STEPS = 20;
    const WHITE_STYLES = Array.from(
        { length: ALPHA_STEPS + 1 },
        (_, idx) => `rgba(255, 255, 255, ${(idx / ALPHA_STEPS).toFixed(2)})`
    );
    const GLOW_STYLES = Array.from(
        { length: ALPHA_STEPS + 1 },
        (_, idx) => `rgba(224, 242, 254, ${(idx / ALPHA_STEPS).toFixed(2)})`
    );
    const whiteBuckets = Array.from({ length: ALPHA_STEPS + 1 }, () => []);
    const glowBuckets = Array.from({ length: ALPHA_STEPS + 1 }, () => []);

    const renderFrame = (staticOnly = false) => {
        ctx.clearRect(0, 0, width, height);
        if (!staticOnly) time += 0.018;

        const sweepX = ((Math.sin(time * 0.65) + 1) * 0.5) * width;
        const influenceRadius = Math.min(200, Math.max(120, width * 0.16));

        for (let i = ripples.length - 1; i >= 0; i--) {
            ripples[i].radius += 9;
            ripples[i].strength *= 0.94;
            if (ripples[i].strength < 0.02) ripples.splice(i, 1);
        }

        const lerp = staticOnly ? 1 : 0.16;

        // Batch 1: seluruh titik latar statis/non-glow dalam satu path tunggal
        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.beginPath();

        for (let i = 0; i < dots.length; i++) {
            const d = dots[i];
            let targetX = d.ox;
            let targetY = d.oy;
            let targetR = d.baseR;
            let targetGlow = 0;

            if (!prefersReducedMotion) {
                if (pointer.active) {
                    const dx = d.ox - pointer.x;
                    const dy = d.oy - pointer.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < influenceRadius) {
                        const f = 1 - dist / influenceRadius;
                        const smoothF = f * f * (3 - 2 * f);
                        const push = smoothF * (d.isLetter ? 9 : 14);
                        const inv = dist > 0.001 ? 1 / dist : 0;
                        targetX = d.ox + dx * inv * push;
                        targetY = d.oy + dy * inv * push;
                        targetR = d.baseR + smoothF * (d.isLetter ? 2.1 : 2.6);
                        targetGlow = smoothF;
                    }
                } else {
                    const sweepDist = Math.abs(d.ox - sweepX);
                    if (d.isLetter && sweepDist < 130) {
                        const sf = 1 - sweepDist / 130;
                        targetR = d.baseR + sf * sf * 0.95;
                        targetGlow = sf * sf * 0.45;
                    }
                }

                for (let r = 0; r < ripples.length; r++) {
                    const rp = ripples[r];
                    const rdx = d.ox - rp.x;
                    const rdy = d.oy - rp.y;
                    const rDist = Math.hypot(rdx, rdy);
                    const band = Math.abs(rDist - rp.radius);
                    if (band < 38) {
                        const rf = (1 - band / 38) * rp.strength;
                        targetR += rf * 2.4;
                        targetGlow = Math.min(1, targetGlow + rf * 0.9);
                    }
                }
            }

            d.x += (targetX - d.x) * lerp;
            d.y += (targetY - d.y) * lerp;
            d.r += (targetR - d.r) * lerp;
            d.glow += (targetGlow - d.glow) * lerp;

            if (!d.isLetter && d.glow < 0.008) {
                ctx.moveTo(d.x + d.r, d.y);
                ctx.arc(d.x, d.y, d.r, 0, TWO_PI);
            } else if (d.isLetter) {
                const a = Math.min(1, 0.78 + d.alpha * 0.2 + d.glow * 0.12);
                const bucketIdx = Math.min(ALPHA_STEPS, Math.max(0, Math.round(a * ALPHA_STEPS)));
                if (d.glow > 0.12) {
                    glowBuckets[bucketIdx].push(d);
                } else {
                    whiteBuckets[bucketIdx].push(d);
                }
            } else {
                const a = Math.min(1, 0.16 + d.glow * 0.62);
                const bucketIdx = Math.min(ALPHA_STEPS, Math.max(0, Math.round(a * ALPHA_STEPS)));
                whiteBuckets[bucketIdx].push(d);
            }
        }

        ctx.fill();

        // Batch 2: titik huruf & titik ber-glow dikelompokkan per bucket warna
        for (let b = 0; b <= ALPHA_STEPS; b++) {
            const list = whiteBuckets[b];
            if (list.length > 0) {
                ctx.fillStyle = WHITE_STYLES[b];
                ctx.beginPath();
                for (let j = 0; j < list.length; j++) {
                    const d = list[j];
                    ctx.moveTo(d.x + d.r, d.y);
                    ctx.arc(d.x, d.y, d.r, 0, TWO_PI);
                }
                ctx.fill();
                list.length = 0;
            }
        }

        for (let b = 0; b <= ALPHA_STEPS; b++) {
            const list = glowBuckets[b];
            if (list.length > 0) {
                ctx.fillStyle = GLOW_STYLES[b];
                ctx.beginPath();
                for (let j = 0; j < list.length; j++) {
                    const d = list[j];
                    ctx.moveTo(d.x + d.r, d.y);
                    ctx.arc(d.x, d.y, d.r, 0, TWO_PI);
                }
                ctx.fill();
                list.length = 0;
            }
        }
    };

    let lastAmbientDraw = 0;
    const loop = (now) => {
        if (!isVisible || prefersReducedMotion || document.hidden) {
            rafId = 0;
            return;
        }
        const isInteractive = pointer.active || ripples.length > 0;
        if (isInteractive || now - lastAmbientDraw >= 42) {
            lastAmbientDraw = now;
            renderFrame(false);
        }
        rafId = requestAnimationFrame(loop);
    };

    const startLoop = () => {
        if (!rafId && isVisible && !prefersReducedMotion && !document.hidden) {
            rafId = requestAnimationFrame(loop);
        }
    };

    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && isVisible) startLoop();
    });

    stage.addEventListener('pointermove', (e) => {
        const rect = stage.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
    });

    stage.addEventListener('pointerleave', () => {
        pointer.active = false;
    });

    stage.addEventListener('pointerdown', (e) => {
        const rect = stage.getBoundingClientRect();
        ripples.push({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            radius: 6,
            strength: 1,
        });
    });

    const io = new IntersectionObserver(
        (entries) => {
            isVisible = entries[0]?.isIntersecting ?? false;
            if (isVisible) startLoop();
        },
        { threshold: 0.05 }
    );
    io.observe(stage);

    let resizeTimer = 0;
    let lastStageW = 0;
    let lastStageH = 0;
    const ro = new ResizeObserver((entries) => {
        const cr = entries[0]?.contentRect;
        if (cr) {
            const nw = Math.floor(cr.width);
            const nh = Math.floor(cr.height);
            if (nw === lastStageW && nh === lastStageH) return;
            lastStageW = nw;
            lastStageH = nh;
        }
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(buildGrid, 120);
    });
    ro.observe(stage);

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(buildGrid);
    } else {
        buildGrid();
    }
}
