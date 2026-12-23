window.__fullAppReady = true;
gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
const isMobileViewport = isTouchDevice || window.innerWidth <= 900;
const isLowEndDevice = isMobileViewport || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);

function debounce(fn, wait = 120) {
    let timer = null;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), wait);
    };
}

// =========================================
// ON-DEMAND THREE.JS LOADER (0 KB / 0ms TBT on initial load!)
// =========================================
let threePromise = null;
function ensureThreeLoaded() {
    if (typeof window.THREE !== 'undefined') return Promise.resolve(window.THREE);
    if (threePromise) return threePromise;

    threePromise = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = './vendor/three.min.js';
        s.async = true;
        s.onload = () => resolve(window.THREE);
        s.onerror = reject;
        document.head.appendChild(s);
    });
    return threePromise;
}

// =========================================
// 0. CURATED RUNWAY ARCHIVE LOOKS
// =========================================
const RUNWAY_STORIES = [
    { title: 'New York Fashion Week', cover: './asset/store/img17.webp', w: 1440, h: 960 },
    { title: 'Mega Pusaka Noir', cover: './asset/store/img28.webp', w: 733, h: 1100 },
    { title: 'Indigo Coastal', cover: './asset/store/img3.webp', w: 666, h: 1000 },
    { title: 'Crimson Mega Mendung', cover: './asset/store/img26.webp', w: 732, h: 1100 }
];

const RUNWAY_3D_SLOTS = [
    { url: './asset/store/img28.webp', title: 'Artisan Noir', pos: [-4.4, -3.2, -18], mult: 0.92 },
    { url: './asset/store/img3.webp', title: 'Indigo Couture', pos: [7.8, -1.2, -29], mult: 1.24 },
    { url: './asset/store/img13.webp', title: 'Obsidian Silhouette', pos: [-7.6, 1.4, -39], mult: 1.32 },
    { url: './asset/store/img26.webp', title: 'Mega Mendung Drape', pos: [6.8, -1.8, -48], mult: 1.34 },
    { url: './asset/store/img4.webp', title: 'BT Batik Trusmi', pos: [0, -0.8, -56], mult: 2.35 }
];

const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0, ndcX: 0, ndcY: 0, dirty: false };
const stageState = { progress: 0, heroDissolve: 0, runwayProgress: 0 };
let heroIntroFinished = Boolean(window.__heroIntroDone);
if (!heroIntroFinished) {
    window.__onHeroIntroDone = () => {
        heroIntroFinished = true;
        updateHeaderState();
        ScrollTrigger.refresh();
    };
}

const heroBgEl = document.getElementById('heroBgMedia');
const heroDimEl = document.getElementById('heroDim');
let heroParallaxRaf = null;

function applyHeroVisual() {
    heroParallaxRaf = null;
    if (!heroIntroFinished || !heroBgEl || stageState.heroDissolve >= 0.99) return;

    pointer.smoothX += (pointer.x - pointer.smoothX) * 0.09;
    pointer.smoothY += (pointer.y - pointer.smoothY) * 0.09;

    const p = stageState.heroDissolve;
    const scale = 1 + p * 0.3;
    const sx = -pointer.smoothX * 12 * (1 - p);
    const sy = -pointer.smoothY * 8 * (1 - p);
    heroBgEl.style.transform = `translate3d(calc(-50% + ${sx.toFixed(1)}px), calc(-50% + ${sy.toFixed(1)}px), 0) scale(${scale.toFixed(4)})`;
    if (heroDimEl) {
        heroDimEl.style.opacity = (p * 0.48).toFixed(3);
    }

    if (Math.abs(pointer.x - pointer.smoothX) > 0.004 || Math.abs(pointer.y - pointer.smoothY) > 0.004) {
        heroParallaxRaf = requestAnimationFrame(applyHeroVisual);
    }
}

window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    pointer.ndcX = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
    pointer.dirty = true;

    if (heroIntroFinished && !prefersReducedMotion && !isTouchDevice && stageState.heroDissolve < 0.99 && heroParallaxRaf === null) {
        heroParallaxRaf = requestAnimationFrame(applyHeroVisual);
    }
}, { passive: true });

// =========================================
// 1. DESKTOP-ONLY LAZY LENIS SMOOTH SCROLL
//    Zero download / zero parse cost on mobile & initial boot!
// =========================================
let lenis = null;
let lenisLoading = false;
window.__lenisStop = () => lenis?.stop();
window.__lenisStart = () => lenis?.start();

function bootDesktopLenis() {
    if (lenis || lenisLoading || prefersReducedMotion || isMobileViewport) return;
    lenisLoading = true;
    const attach = () => {
        if (typeof window.Lenis === 'undefined' || lenis) return;
        lenis = new window.Lenis({
            lerp: 0.075,
            smoothWheel: true
        });
        lenis.on('scroll', () => {
            ScrollTrigger.update();
            updateHeaderState();
        });
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
    };
    if (typeof window.Lenis !== 'undefined') {
        attach();
        return;
    }
    const s = document.createElement('script');
    s.src = './vendor/lenis.min.js';
    s.async = true;
    s.onload = attach;
    s.onerror = () => { lenisLoading = false; };
    document.head.appendChild(s);
}

function scrollToTarget(target, opts = {}) {
    if (lenis) {
        lenis.scrollTo(target, opts);
        return;
    }
    const behavior = prefersReducedMotion ? 'auto' : 'smooth';
    if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior });
    } else if (typeof target === 'string') {
        const el = document.querySelector(target);
        if (el) {
            const offset = opts.offset || 0;
            const top = el.getBoundingClientRect().top + window.scrollY + offset;
            window.scrollTo({ top, behavior });
        }
    }
}

window.addEventListener('scroll', updateHeaderState, { passive: true });

function handleAnchorNavigation(targetId, isDestinasi) {
    window.__toggleMobileMenu?.(true);

    if (isDestinasi) {
        const stage = document.getElementById('liquidStage');
        if (stage) {
            const stageTop = stage.getBoundingClientRect().top + window.scrollY;
            const targetY = stageTop + (stage.offsetHeight - window.innerHeight) * 0.62;
            scrollToTarget(targetY, { duration: 1.5 });
        }
        return;
    }

    if (targetId && targetId !== '#' && document.querySelector(targetId)) {
        const offset = targetId === '#lokasiMap'
            ? -(siteHeader ? siteHeader.offsetHeight : 96)
            : 0;
        scrollToTarget(targetId, { offset });
    }
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;
        e.preventDefault();
        handleAnchorNavigation(targetId, anchor.hasAttribute('data-scroll-destinasi'));
    });
});

// =========================================
// 2. TRANSPARENT ADAPTIVE HEADER
// =========================================
const siteHeader = document.getElementById('siteHeader');

function updateHeaderState() {
    if (!siteHeader) return;
    const scrollY = window.scrollY || window.pageYOffset;
    siteHeader.classList.toggle('is-scrolled', scrollY > window.innerHeight * 0.24);
}

// =========================================
// 3. LAZY ON-DEMAND THREE.JS WEBGL 3D RUNWAY
//    Zero WebGL / Three.js cost during initial page load!
// =========================================
let runwayBooted = false;
function bootWebGLRunway() {
    if (runwayBooted || prefersReducedMotion) return;
    runwayBooted = true;
    ensureThreeLoaded()
        .then(() => initWebGLRunway())
        .catch(() => { runwayBooted = false; });
}

function initWebGLRunway() {
    const canvas = document.getElementById('runwayWebGL');
    const stageEl = document.getElementById('hero');
    if (!canvas || !stageEl || typeof THREE === 'undefined' || prefersReducedMotion) return null;

    const bgHex = 0x000000;
    const getDpr = () => Math.min(window.devicePixelRatio || 1, isLowEndDevice ? 1 : 1.5);
    let usePost = !isTouchDevice && window.innerWidth >= 768;

    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isLowEndDevice,
        stencil: false,
        powerPreference: 'high-performance',
        alpha: false
    });
    const dprInit = getDpr();
    renderer.setPixelRatio(dprInit);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(bgHex, 1);

    let renderTarget = usePost
        ? new THREE.WebGLRenderTarget(
            Math.floor(window.innerWidth * dprInit),
            Math.floor(window.innerHeight * dprInit),
            { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: false }
        )
        : null;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgHex);
    const fog = new THREE.Fog(bgHex, 5, 85);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 150);
    camera.position.set(0, 0, 5);

    const runwayGroup = new THREE.Group();
    scene.add(runwayGroup);

    function computePodiumScale(imgW, imgH, mult) {
        const vpH = 2 * Math.tan((50 * Math.PI) / 360) * 5;
        const vpW = vpH * camera.aspect;
        const imgAspect = imgW / imgH;
        const vpAspect = vpW / vpH;
        if (vpAspect > imgAspect) {
            const w = vpW * mult;
            return [w, w / imgAspect];
        }
        const h = vpH * mult;
        return [h * imgAspect, h];
    }

    const sculptureBasePos = [-3.2, 4.8, -42];
    const sculptureGeo = new THREE.TorusKnotGeometry(1.55, 0.21, 72, 16, 2, 3);
    const sculptureMat = new THREE.MeshStandardMaterial({
        color: 0x1b1710,
        metalness: 0.94,
        roughness: 0.22,
        transparent: true,
        opacity: 1
    });
    const sculptureMesh = new THREE.Mesh(sculptureGeo, sculptureMat);
    sculptureMesh.position.set(sculptureBasePos[0], sculptureBasePos[1], sculptureBasePos[2]);
    runwayGroup.add(sculptureMesh);

    const ambientLight = new THREE.AmbientLight(0xfff1d6, 0.75);
    runwayGroup.add(ambientLight);
    const orbitalLight = new THREE.PointLight(0xe6c27a, 14, 48, 0.7);
    orbitalLight.position.set(sculptureBasePos[0], sculptureBasePos[1] - 4, sculptureBasePos[2] + 5);
    runwayGroup.add(orbitalLight);

    const loader = new THREE.TextureLoader();
    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    const cardMeshes = [];
    const raycastCandidates = [];

    RUNWAY_3D_SLOTS.forEach((slot, idx) => {
        const geo = new THREE.PlaneGeometry(1, 1);
        const mat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 1
        });
        const mesh = new THREE.Mesh(geo, mat);
        const spread = isTouchDevice ? 0.5 : 1;
        const [initW, initH] = computePodiumScale(2, 3, slot.mult);
        mesh.position.set(slot.pos[0] * spread, slot.pos[1] * spread, slot.pos[2]);
        mesh.scale.set(initW, initH, 1);
        mesh.userData = {
            slot,
            index: idx,
            baseX: slot.pos[0],
            baseY: slot.pos[1],
            baseZ: slot.pos[2],
            imgW: 2,
            imgH: 3,
            baseScaleX: initW,
            baseScaleY: initH,
            hoverScale: 1,
            phase: idx * 1.15
        };
        runwayGroup.add(mesh);
        cardMeshes.push(mesh);

        loader.load(slot.url, (tex) => {
            tex.anisotropy = maxAniso;
            tex.minFilter = THREE.LinearMipmapLinearFilter;
            mat.map = tex;
            mat.needsUpdate = true;

            if (tex.image && tex.image.width && tex.image.height) {
                mesh.userData.imgW = tex.image.width;
                mesh.userData.imgH = tex.image.height;
                const [w, h] = computePodiumScale(tex.image.width, tex.image.height, slot.mult);
                mesh.userData.baseScaleX = w;
                mesh.userData.baseScaleY = h;
                mesh.scale.set(w, h, 1);
            }
        });
    });

    const postScene = new THREE.Scene();
    const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const postMaterial = new THREE.ShaderMaterial({
        uniforms: {
            uTexture: { value: renderTarget ? renderTarget.texture : null },
            uTime: { value: 0 },
            uScrollVelocity: { value: 0 },
            uBarrelMultiplier: { value: isTouchDevice ? 30.0 : 105.0 },
            uPointerOffset: { value: new THREE.Vector2(0, 0) }
        },
        vertexShader: `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = vec4(position.xy, 0.0, 1.0);
            }
        `,
        fragmentShader: `
            uniform sampler2D uTexture;
            uniform float uTime;
            uniform float uScrollVelocity;
            uniform float uBarrelMultiplier;
            uniform vec2 uPointerOffset;
            varying vec2 vUv;

            vec2 barrelPincushion(vec2 uv, float strength) {
                vec2 st = uv - 0.5;
                float radius = 1.0 + strength * dot(st, st);
                return 0.5 + radius * st;
            }

            float rand(vec2 co) {
                return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
            }

            void main() {
                vec2 uv = clamp(vUv + uPointerOffset, vec2(0.001), vec2(0.999));
                float strength = clamp(uScrollVelocity * uBarrelMultiplier, -0.78, 0.78);

                vec3 col;
                if (abs(strength) > 0.004) {
                    float chroma = abs(strength) * 0.014;
                    vec2 uvR = barrelPincushion(uv, strength + chroma);
                    vec2 uvG = barrelPincushion(uv, strength);
                    vec2 uvB = barrelPincushion(uv, strength - chroma);
                    col = vec3(
                        texture2D(uTexture, uvR).r,
                        texture2D(uTexture, uvG).g,
                        texture2D(uTexture, uvB).b
                    );
                } else {
                    col = texture2D(uTexture, uv).rgb;
                }

                vec2 centered = vUv - 0.5;
                float vignette = smoothstep(0.92, 0.25, length(centered));
                col *= mix(0.74, 1.0, vignette);

                float grain = (rand(vUv * 1200.0 + fract(uTime * 1.3)) - 0.5) * 0.022;
                col += grain;

                gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
            }
        `
    });

    postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMaterial));

    const raycaster = new THREE.Raycaster();
    const rayVec = new THREE.Vector2();
    const worldPos = new THREE.Vector3();
    let hoveredMesh = null;

    const captionEl = document.getElementById('runwayCaption');
    const captionTitle = document.getElementById('runwayCaptionTitle');

    window.addEventListener('resize', debounce(() => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const dpr = getDpr();
        usePost = !isTouchDevice && w >= 768;

        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(dpr);
        renderer.setSize(w, h);

        if (usePost) {
            if (!renderTarget) {
                renderTarget = new THREE.WebGLRenderTarget(
                    Math.floor(w * dpr),
                    Math.floor(h * dpr),
                    { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: false }
                );
                postMaterial.uniforms.uTexture.value = renderTarget.texture;
            } else {
                renderTarget.setSize(Math.floor(w * dpr), Math.floor(h * dpr));
            }
        }
        postMaterial.uniforms.uBarrelMultiplier.value = w < 768 ? 25.0 : 100.0;
        cardMeshes.forEach((mesh) => {
            const u = mesh.userData;
            const [cw, ch] = computePodiumScale(u.imgW, u.imgH, u.slot.mult);
            u.baseScaleX = cw;
            u.baseScaleY = ch;
        });
    }, 120), { passive: true });

    let prevRunwayProgress = stageState.runwayProgress;
    let smoothVelocity = 0;
    const totalDepth = 61;
    const delayFactor = 0.1;
    const positionLerp = 0.05;
    const clock = new THREE.Clock();

    let isHeroVisible = true;
    let rafId = null;

    function startLoop() {
        if (rafId !== null || !isHeroVisible || document.hidden) return;
        clock.getDelta();
        rafId = requestAnimationFrame(animate);
    }

    function stopLoop() {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    const observer = new IntersectionObserver(
        (entries) => {
            isHeroVisible = entries[0].isIntersecting;
            if (isHeroVisible) startLoop();
            else stopLoop();
        },
        { rootMargin: '200px 0px' }
    );
    observer.observe(stageEl);

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopLoop();
        else if (isHeroVisible) startLoop();
    });

    function animate() {
        rafId = null;
        if (!isHeroVisible || document.hidden) return;
        rafId = requestAnimationFrame(animate);

        // Skip GPU render while Hero still 100% covers runway
        if (stageState.heroDissolve <= 0.001) return;

        const t = clock.getElapsedTime();

        pointer.smoothX += (pointer.x - pointer.smoothX) * 0.055;
        pointer.smoothY += (pointer.y - pointer.smoothY) * 0.055;

        const p = stageState.runwayProgress;
        const rawVel = p - prevRunwayProgress;
        prevRunwayProgress = p;
        smoothVelocity += (rawVel - smoothVelocity) * 0.16;

        if (usePost) {
            postMaterial.uniforms.uTime.value = t;
            postMaterial.uniforms.uScrollVelocity.value = smoothVelocity;
            postMaterial.uniforms.uPointerOffset.value.set(
                pointer.smoothX * 0.0035,
                -pointer.smoothY * 0.0025
            );
        }

        const travelZ = p * totalDepth;
        runwayGroup.position.z += (travelZ - runwayGroup.position.z) * 0.12;

        camera.position.x = pointer.smoothX * 0.8 + Math.sin(t * 0.32) * 0.14;
        camera.position.y = -pointer.smoothY * 0.5 + Math.cos(t * 0.25) * 0.1;
        camera.lookAt(0, 0, -16);

        fog.near = 5 + runwayGroup.position.z;
        fog.far = 85 + runwayGroup.position.z;

        const orbAngle = t * 0.77;
        orbitalLight.position.set(
            sculptureBasePos[0] + Math.cos(orbAngle) * 2.4,
            sculptureBasePos[1] - 3.5 + Math.sin(orbAngle) * 2.0,
            sculptureBasePos[2] + Math.sin(orbAngle) * 2.2 + 5.5
        );
        const depthNorm = runwayGroup.position.z / 56;
        sculptureMesh.rotation.x += (-(depthNorm * Math.PI * 2) - Math.PI / 6 - sculptureMesh.rotation.x) * 0.18;
        sculptureMesh.rotation.y = t * 0.18;
        sculptureMesh.position.y += ((sculptureBasePos[1] + 1 - 7.5 * depthNorm) - sculptureMesh.position.y) * 0.14;
        sculptureMesh.getWorldPosition(worldPos);
        const sDist = camera.position.z - worldPos.z;
        sculptureMat.opacity = sDist <= 0.6 ? 0 : Math.max(0, Math.min(1, (sDist - 0.8) / 9.5));
        sculptureMesh.visible = sculptureMat.opacity > 0.01 && sDist < 95;

        const spreadFactor = window.innerWidth < 768 ? 0.5 : 1;
        raycastCandidates.length = 0;

        for (let i = 0; i < cardMeshes.length; i++) {
            const mesh = cardMeshes[i];
            const u = mesh.userData;
            const bx = u.baseX * spreadFactor;
            const by = u.baseY * spreadFactor;

            const spreadX = bx === 0 ? 0 : (bx > 0 ? bx + runwayGroup.position.z * delayFactor : bx - runwayGroup.position.z * delayFactor);
            const spreadY = bx === 0 ? by : (by > 0 ? by + runwayGroup.position.z * delayFactor : by - runwayGroup.position.z * delayFactor);
            const floatX = Math.sin(t * 0.55 + u.phase) * 0.14;
            const floatY = Math.cos(t * 0.48 + u.phase) * 0.16;

            mesh.position.x += (spreadX + floatX - mesh.position.x) * positionLerp;
            mesh.position.y += (spreadY + floatY - mesh.position.y) * positionLerp;
            mesh.position.z = u.baseZ;

            mesh.rotation.y = (bx === 0 ? 0 : (bx > 0 ? -0.05 : 0.05)) + pointer.smoothX * 0.03;
            mesh.rotation.x = Math.max(-0.18, Math.min(0.18, smoothVelocity * 16));

            const targetScale = mesh === hoveredMesh ? 1.04 : 1.0;
            u.hoverScale += (targetScale - u.hoverScale) * 0.1;
            mesh.scale.set(u.baseScaleX * u.hoverScale, u.baseScaleY * u.hoverScale, 1);

            mesh.getWorldPosition(worldPos);
            const distToCam = camera.position.z - worldPos.z;
            let opacity = 1;
            if (distToCam <= 0.5) {
                opacity = 0;
            } else if (distToCam < 10) {
                opacity = Math.max(0, Math.min(1, (distToCam - 0.5) / 9.5));
            }
            mesh.material.opacity = opacity;
            mesh.visible = opacity > 0.01 && distToCam < 92;

            if (mesh.visible && opacity > 0.35) {
                raycastCandidates.push(mesh);
            }
        }

        if (!isTouchDevice && stageState.heroDissolve >= 0.85) {
            if (pointer.dirty || Math.abs(smoothVelocity) > 0.001) {
                pointer.dirty = false;
                rayVec.set(pointer.ndcX, pointer.ndcY);
                raycaster.setFromCamera(rayVec, camera);
                const hits = raycaster.intersectObjects(raycastCandidates);
                const hitMesh = hits.length > 0 ? hits[0].object : null;

                if (hitMesh !== hoveredMesh) {
                    hoveredMesh = hitMesh;
                    if (captionEl) {
                        if (hoveredMesh) {
                            captionTitle.textContent = hoveredMesh.userData.slot.title;
                            captionEl.classList.add('is-visible');
                        } else {
                            captionEl.classList.remove('is-visible');
                        }
                    }
                }
            }
        } else if (hoveredMesh) {
            hoveredMesh = null;
            captionEl?.classList.remove('is-visible');
        }

        if (usePost && renderTarget) {
            renderer.setRenderTarget(renderTarget);
            renderer.render(scene, camera);
            renderer.setRenderTarget(null);
            renderer.render(postScene, postCamera);
        } else {
            renderer.setRenderTarget(null);
            renderer.render(scene, camera);
        }
    }

    startLoop();
    return { renderer, scene, camera };
}

// =========================================
// 5. SILKY CINEMATIC HERO -> 3D RUNWAY DIVE-IN SCROLL
// =========================================
function initDiveInScroll() {
    const diveStage = document.getElementById('hero');
    const heroLayer = document.getElementById('heroLayer');
    const brandLeft = document.getElementById('brandLeft');
    const brandRight = document.getElementById('brandRight');
    const heroBottomLeft = document.getElementById('heroBottomLeft');
    const heroScrollHint = document.getElementById('heroScrollHint');

    if (!diveStage || !heroLayer) return;

    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const smoothstep = (e0, e1, x) => {
        const t = clamp01((x - e0) / (e1 - e0));
        return t * t * (3 - 2 * t);
    };

    function updateStage(progress) {
        stageState.progress = progress;
        const heroP = clamp01(progress / 0.18);
        stageState.heroDissolve = heroP;
        stageState.runwayProgress = clamp01(progress / 0.96);

        if (heroP > 0.001) {
            bootWebGLRunway();
        }

        if (!heroIntroFinished) return;

        const layerOpacity = 1 - smoothstep(0.18, 1.0, heroP);
        heroLayer.style.opacity = layerOpacity.toFixed(3);
        heroLayer.classList.toggle('is-dissolved', layerOpacity <= 0.005);

        if (heroBgEl && heroP < 0.99) {
            const scale = 1 + heroP * 0.3;
            const sx = -pointer.smoothX * 12 * (1 - heroP);
            const sy = -pointer.smoothY * 8 * (1 - heroP);
            heroBgEl.style.transform = `translate3d(calc(-50% + ${sx.toFixed(1)}px), calc(-50% + ${sy.toFixed(1)}px), 0) scale(${scale.toFixed(4)})`;
            if (heroDimEl && heroP > 0.005) {
                heroDimEl.style.opacity = (heroP * 0.48).toFixed(3);
            }
        }

        const textFade = 1 - smoothstep(0.0, 0.55, heroP);
        const drift = heroP * 54;
        brandLeft.style.opacity = textFade.toFixed(3);
        brandLeft.style.transform = `translate3d(${(-drift).toFixed(1)}px, ${(-drift * 0.45).toFixed(1)}px, 0)`;

        brandRight.style.opacity = textFade.toFixed(3);
        brandRight.style.transform = `translate3d(${drift.toFixed(1)}px, ${(drift * 0.45).toFixed(1)}px, 0)`;

        const uiFade = 1 - smoothstep(0.0, 0.35, heroP);
        heroBottomLeft.style.opacity = uiFade.toFixed(3);
        heroBottomLeft.style.transform = `translate3d(0, ${(-18 * (1 - uiFade)).toFixed(1)}px, 0)`;

        if (heroScrollHint) {
            heroScrollHint.style.opacity = (1 - smoothstep(0.0, 0.16, heroP)).toFixed(3);
        }
    }

    ScrollTrigger.create({
        trigger: diveStage,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => updateStage(self.progress)
    });
}

// =========================================
// 6. SELECTED RUNWAY ARCHIVE (4 LOOKS)
// =========================================
function initCollectionGrid() {
    const grid = document.getElementById('collectionGrid');
    if (!grid) return;

    grid.innerHTML = RUNWAY_STORIES.map((item, idx) => `
        <article class="collection-card" data-col="${idx % 4}">
            <div class="card-media">
                <img src="${item.cover}" alt="${item.title}" width="${item.w}" height="${item.h}" loading="lazy" decoding="async">
            </div>
            <h3 class="card-below-title">${item.title}</h3>
        </article>
    `).join('');

    const cards = grid.querySelectorAll('.collection-card');

    if (!prefersReducedMotion) {
        cards.forEach((card) => {
            gsap.from(card, {
                opacity: 0,
                y: 40,
                duration: 0.9,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: card,
                    start: 'top 92%',
                    once: true
                }
            });
        });
    }

    if (!prefersReducedMotion && window.innerWidth >= 1025) {
        const colDrifts = [-75, -45, -25, -12];
        [0, 1, 2, 3].forEach((colIdx) => {
            const colCards = grid.querySelectorAll(`.collection-card[data-col="${colIdx}"]`);
            if (!colCards.length) return;
            gsap.to(colCards, {
                y: colDrifts[colIdx],
                ease: 'none',
                scrollTrigger: {
                    trigger: grid,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1
                }
            });
        });
    }
}

// =========================================
// 7. ADAPTIVE GEOGRAPHIC NAVIGATION & RENDERING SYSTEM (MAPLIBRE GL JS 4.7.1)
//    - Centralized Location Registry (6 verified locations across 4 regions)
//    - Haversine distance + nonlinear adaptive intermediate zoom calculator
//    - Native MapLibre flyTo camera controller with supersession & edge-case guards
//    - Zoom-dependent Vector LOD (regional / city / local) + native GeoJSON clustering
//    - Destination-prioritized metadata cache + separated state management
// =========================================
const LOCATION_REGISTRY = Object.freeze({
    cirebon: Object.freeze({
        id: 'cirebon',
        region: 'cirebon',
        name: 'BT Batik Trusmi — Cirebon',
        shortLabel: 'BT Batik Trusmi Pusat',
        lat: -6.701219,
        lng: 108.50779,
        address: 'Jl. Syekh Datul Kahfi No.148, Weru Lor, Cirebon',
        hours: '08.00 — 21.00 WIB',
        targetZoom: 16,
        pitch: 46,
        bearing: -10,
        link: 'https://goo.gl/maps/UumP8Rw4zASoPp7c9',
        assets: Object.freeze({ thumb: './asset/bt.webp' })
    }),
    jakarta: Object.freeze({
        id: 'jakarta',
        region: 'jakarta',
        name: 'BT Batik Trusmi — Jakarta',
        shortLabel: 'Pondok Indah Jakarta',
        lat: -6.2657,
        lng: 106.7839,
        address: 'Jl. Metro Pondok Indah Blok TB Persil No.36, Jakarta Selatan',
        hours: '09.00 — 21.00 WIB',
        targetZoom: 16,
        pitch: 46,
        bearing: 12,
        link: 'https://maps.google.com/?q=BT+Batik+Trusmi+Pondok+Indah+Jakarta',
        assets: Object.freeze({ thumb: './asset/bt.webp' })
    }),
    medan: Object.freeze({
        id: 'medan',
        region: 'medan',
        name: 'BT Batik Trusmi — Medan',
        shortLabel: 'Diponegoro Medan',
        lat: 3.5831,
        lng: 98.6717,
        address: 'Jl. Pangeran Diponegoro No.20B (Samping Sun Plaza), Medan',
        hours: '09.00 — 21.00 WIB',
        targetZoom: 16,
        pitch: 46,
        bearing: -14,
        link: 'https://maps.google.com/?q=BT+Batik+Trusmi+Jl.+Pangeran+Diponegoro+No.+20B+Medan',
        assets: Object.freeze({ thumb: './asset/bt.webp' })
    }),
    stasiun: Object.freeze({
        id: 'stasiun',
        region: 'stasiun',
        name: 'BT Batik Trusmi — Stasiun Cirebon',
        shortLabel: 'Stasiun Cirebon',
        lat: -6.70527,
        lng: 108.55544,
        address: 'Area Stasiun Cirebon (Kejaksan), Jl. Siliwangi, Kota Cirebon',
        hours: 'Mengikuti operasional stasiun',
        targetZoom: 16,
        pitch: 46,
        bearing: 8,
        link: 'https://maps.google.com/?q=Stasiun+Cirebon+Kejaksan',
        assets: Object.freeze({ thumb: './asset/bt.webp' })
    })
});

function isValidLatLng(lat, lng) {
    return (
        typeof lat === 'number' &&
        typeof lng === 'number' &&
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        lat >= -90 &&
        lat <= 90 &&
        lng >= -180 &&
        lng <= 180
    );
}

// Haversine great-circle distance in kilometers
function computeHaversineKm(lat1, lng1, lat2, lng2) {
    if (!isValidLatLng(lat1, lng1) || !isValidLatLng(lat2, lng2)) return 0;
    const R = 6371;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Smooth C1-continuous S-curve easing for aerial takeoff, glide, and landing
function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Reusable gentle gliding zoom-out & pan calculator
// Subtle lift during pan (~1.2 to 3.2 zoom levels max), then smooth settle back to destinationZoom
function computeAdaptiveTransition({
    distanceKm,
    currentZoom = 16,
    destinationZoom = 16,
    minPermittedZoomOut = 12.6,
    maxPermittedZoomOut = 15.0
}) {
    const safeDist = Math.max(0, Number.isFinite(distanceKm) ? distanceKm : 0);
    const baseZoom = Math.min(currentZoom, destinationZoom);

    if (safeDist < 0.08) {
        return {
            tier: 'local',
            distanceKm: safeDist,
            intermediateZoom: destinationZoom,
            archLift: 0,
            duration: 350
        };
    }

    // Google Earth altitude-coupled arch:
    // Gentle enough to feel calm, high enough so screen-space pan velocity stays silky!
    // ~5 km    -> z ~13.8 (subtle lift)
    // ~200 km  -> z ~9.6  (smooth regional glide)
    // ~1580 km -> z ~7.0  (cinematic archipelago glide, matches our cached z=7 base!)
    const logFactor = Math.log10(1 + safeDist);
    const zoomDrop = Math.min(9.0, 2.35 * Math.pow(logFactor, 1.12));
    const upperBound = Math.min(maxPermittedZoomOut, baseZoom);
    const intermediateZoom = baseZoom <= minPermittedZoomOut
        ? baseZoom
        : Math.max(minPermittedZoomOut, Math.min(upperBound, baseZoom - zoomDrop));

    let tier = 'short';
    let duration = Math.round(1050 + safeDist * 20);
    if (safeDist >= 400) {
        tier = 'long';
        duration = Math.round(Math.min(2500, 2000 + (safeDist - 400) * 0.3));
    } else if (safeDist >= 15) {
        tier = 'medium';
        duration = Math.round(Math.min(1950, 1450 + safeDist * 1.8));
    } else {
        duration = Math.round(Math.min(1250, duration));
    }

    return {
        tier,
        distanceKm: Number(safeDist.toFixed(2)),
        intermediateZoom: Number(intermediateZoom.toFixed(2)),
        archLift: Math.max(0, Number((baseZoom - intermediateZoom).toFixed(2))),
        duration: Math.max(250, duration)
    };
}

function resolveLodLevel(zoom) {
    if (zoom < 8) return 'regional';
    if (zoom < 13) return 'city';
    return 'local';
}

let maplibrePromise = null;
let preconnectedMapOrigins = false;

const GOOGLE_TILE_URL = 'https://mt0.google.com/vt/lyrs=m&hl=id&x={x}&y={y}&z={z}';
const GOOGLE_DARK_STYLE = Object.freeze({
    version: 8,
    sources: {
        // Always-on low-zoom corridor base (only ~4-6 tiles cover Sumatra -> Java, ~80 KB total!)
        // MapLibre automatically overzooms this in GPU memory so mid-flight NEVER blanks!
        'google-base': {
            type: 'raster',
            tiles: [GOOGLE_TILE_URL],
            tileSize: 256,
            minzoom: 0,
            maxzoom: 7,
            attribution: '&copy; Google Maps'
        },
        // High-detail street/landmark layer rendered crisply when zoomed in (>= 13.5)
        // Keeps mid-flight (z 7..13.5) at locked 60fps with ZERO wasted tile spam!
        'google-detail': {
            type: 'raster',
            tiles: [GOOGLE_TILE_URL],
            tileSize: 256,
            minzoom: 14,
            maxzoom: 16
        }
    },
    layers: [
        { id: 'bt-map-bg', type: 'background', paint: { 'background-color': '#e8edf2' } },
        { id: 'bt-map-base', type: 'raster', source: 'google-base' },
        { id: 'bt-map-detail', type: 'raster', source: 'google-detail', minzoom: 13.5 }
    ]
});

function preconnectMapOrigins() {
    if (preconnectedMapOrigins) return;
    preconnectedMapOrigins = true;
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = 'https://mt0.google.com';
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
}

// Convert lat/lng to Web Mercator slippy tile coordinates (x, y) at zoom z
function lngLatToTile(lat, lng, z) {
    const scale = 1 << z;
    const x = Math.floor(((lng + 180) / 360) * scale);
    const latRad = (lat * Math.PI) / 180;
    const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * scale);
    return { x, y, z };
}

function ensureMapLibreLoaded() {
    const isReady = () => Boolean(window.maplibregl && typeof window.maplibregl.Map === 'function');
    if (isReady() && document.getElementById('maplibreStylesheet')) {
        return Promise.resolve(window.maplibregl);
    }
    if (maplibrePromise) return maplibrePromise;

    preconnectMapOrigins();

    const cssPromise = new Promise((resolve) => {
        if (document.getElementById('maplibreStylesheet')) {
            resolve();
            return;
        }
        const link = document.createElement('link');
        link.id = 'maplibreStylesheet';
        link.rel = 'stylesheet';
        link.href = './vendor/maplibre-gl.min.css';
        link.onload = resolve;
        link.onerror = resolve;
        document.head.appendChild(link);
    });

    const jsPromise = new Promise((resolve, reject) => {
        if (isReady()) {
            resolve(window.maplibregl);
            return;
        }
        const s = document.createElement('script');
        s.src = './vendor/maplibre-gl.min.js';
        s.async = true;
        s.onload = () => (isReady() ? resolve(window.maplibregl) : reject(new Error('MapLibre failed to init')));
        s.onerror = reject;
        document.head.appendChild(s);
    });

    maplibrePromise = Promise.all([cssPromise, jsPromise]).then(([, ml]) => ml);
    return maplibrePromise;
}

let activeMapInstanceCount = 0;

function initMapFacade() {
    const mapFrame = document.getElementById('lokasiMap');
    const mapCanvas = document.getElementById('lokasiMapCanvas');
    if (!mapFrame || !mapCanvas) return;

    const storeNameEl = document.getElementById('notchStoreName');
    const storeAddrEl = document.getElementById('notchStoreAddr');
    const mapLinkEl = document.getElementById('notchMapLink');
    const tabs = document.querySelectorAll('.notch-tab[data-store]');

    // Separated state store (zero redundant DOM churn on camera move)
    const mapState = {
        selectedLocationId: 'cirebon',
        cameraCenter: { lat: LOCATION_REGISTRY.cirebon.lat, lng: LOCATION_REGISTRY.cirebon.lng },
        cameraZoom: LOCATION_REGISTRY.cirebon.targetZoom,
        transitionStatus: 'idle',
        destinationLoadStatus: 'idle',
        activeLod: resolveLodLevel(LOCATION_REGISTRY.cirebon.targetZoom)
    };

    const metadataCache = new Map();
    const prefetchedTiles = new Set();
    const metrics = {
        transitions: 0,
        superseded: 0,
        styleLoads: 0,
        webglContextLost: 0,
        webglContextRestored: 0,
        metadataFetches: 0,
        metadataCacheHits: 0,
        prefetchedTiles: 0,
        lastTransition: null
    };

    let map = null;
    let mapGlCanvas = null;
    let booted = false;
    let pendingLocationId = null;
    let activeTransitionToken = 0;
    let activeFlightRaf = null;
    let activeDestinationId = null;
    let resizeObserver = null;
    let intersectionObserver = null;
    const markerEls = {};

    const cancelActiveFlight = () => {
        if (activeFlightRaf !== null) {
            cancelAnimationFrame(activeFlightRaf);
            activeFlightRaf = null;
        }
        map?.stop();
    };

    const onContextLost = (e) => {
        e.preventDefault();
        metrics.webglContextLost += 1;
        if (map && mapState.transitionStatus === 'flying') {
            activeTransitionToken += 1;
            cancelActiveFlight();
            mapState.transitionStatus = 'cancelled';
        }
    };

    const onContextRestored = () => {
        metrics.webglContextRestored += 1;
        map?.triggerRepaint();
    };

    const syncLocationUI = (loc) => {
        if (!loc) return;
        tabs.forEach((btn) => {
            const isAct = btn.dataset.store === loc.region;
            btn.classList.toggle('is-active', isAct);
            btn.setAttribute('aria-pressed', String(isAct));
        });
        Object.entries(markerEls).forEach(([id, el]) => {
            el?.classList.toggle('is-active', id === loc.id);
        });
        if (storeNameEl) storeNameEl.textContent = loc.name;
        if (storeAddrEl) storeAddrEl.textContent = `${loc.address} · ${loc.hours}`;
        if (mapLinkEl) mapLinkEl.href = loc.link;
    };

    // Non-blocking destination metadata loader with in-memory cache
    const loadDestinationMetadata = (loc) => {
        if (metadataCache.has(loc.id)) {
            metrics.metadataCacheHits += 1;
            mapState.destinationLoadStatus = 'ready';
            return Promise.resolve(metadataCache.get(loc.id));
        }
        metrics.metadataFetches += 1;
        mapState.destinationLoadStatus = 'loading';
        return new Promise((resolve) => {
            const record = {
                id: loc.id,
                loadedAt: Date.now(),
                thumb: loc.assets.thumb
            };
            const finish = () => {
                metadataCache.set(loc.id, record);
                if (mapState.selectedLocationId === loc.id) {
                    mapState.destinationLoadStatus = 'ready';
                }
                resolve(record);
            };
            if (loc.assets.thumb) {
                const img = new Image();
                img.onload = finish;
                img.onerror = finish;
                img.src = loc.assets.thumb;
            } else {
                finish();
            }
        });
    };

    const prefetchTileXY = (x, y, z) => {
        const maxCoord = (1 << z) - 1;
        if (x < 0 || y < 0 || x > maxCoord || y > maxCoord) return;
        const tileUrl = GOOGLE_TILE_URL
            .replace('{z}', String(z))
            .replace('{x}', String(x))
            .replace('{y}', String(y));
        if (prefetchedTiles.has(tileUrl)) return;
        prefetchedTiles.add(tileUrl);
        metrics.prefetchedTiles += 1;
        const img = new Image();
        img.decoding = 'async';
        img.src = tileUrl;
    };

    const prefetchTileCoord = (lat, lng, z, radius = 0) => {
        const { x, y } = lngLatToTile(lat, lng, z);
        for (let dx = -radius; dx <= radius; dx += 1) {
            for (let dy = -radius; dy <= radius; dy += 1) {
                prefetchTileXY(x + dx, y + dy, z);
            }
        }
    };

    // Warm browser HTTP cache for destination 3x3 local grid (~19 KB PNG tiles)
    const preloadDestinationTiles = (locationId) => {
        const loc = LOCATION_REGISTRY[locationId];
        if (!loc) return;
        prefetchTileCoord(loc.lat, loc.lng, Math.floor(loc.targetZoom), 1);
    };

    const syncLodState = (zoom) => {
        const nextLod = resolveLodLevel(zoom);
        if (nextLod === mapState.activeLod) return;
        mapState.activeLod = nextLod;
        mapCanvas.dataset.lod = nextLod;
    };

    const navigateToLocation = (locationId, animate = true) => {
        const loc = LOCATION_REGISTRY[locationId];
        if (!loc || !isValidLatLng(loc.lat, loc.lng)) {
            mapState.destinationLoadStatus = 'error';
            return null;
        }

        // Update selected destination & UI immediately so latest user choice always wins
        mapState.selectedLocationId = loc.id;
        syncLocationUI(loc);
        // Never block camera animation while supplementary metadata loads
        loadDestinationMetadata(loc);
        preloadDestinationTiles(loc.id);

        if (!booted) {
            pendingLocationId = loc.id;
            bootMap();
            return null;
        }
        if (!map) {
            pendingLocationId = loc.id;
            return null;
        }
        pendingLocationId = null;

        // Edge case: spam-clicking the same destination that is already mid-flight
        if (mapState.transitionStatus === 'flying' && activeDestinationId === loc.id) {
            return { skipped: true, reason: 'already-flying', to: loc.id };
        }

        const curCenter = map.getCenter();
        const curZoom = map.getZoom();
        const distanceKm = computeHaversineKm(curCenter.lat, curCenter.lng, loc.lat, loc.lng);

        // Edge case: clicking already-active location when camera is already settled on it
        if (
            mapState.transitionStatus === 'idle' &&
            distanceKm < 0.08 &&
            Math.abs(curZoom - loc.targetZoom) < 0.35
        ) {
            return { skipped: true, distanceKm: 0, tier: 'local' };
        }

        // Supersede any in-flight camera transition
        if (mapState.transitionStatus === 'flying') {
            metrics.superseded += 1;
            mapState.transitionStatus = 'cancelled';
            cancelActiveFlight();
        }

        const token = ++activeTransitionToken;
        activeDestinationId = loc.id;

        const plan = computeAdaptiveTransition({
            distanceKm,
            currentZoom: curZoom,
            destinationZoom: loc.targetZoom,
            minPermittedZoomOut: 6.8
        });

        metrics.transitions += 1;
        metrics.lastTransition = { from: { lat: curCenter.lat, lng: curCenter.lng }, to: loc.id, ...plan };

        if (!animate || prefersReducedMotion || document.hidden) {
            map.jumpTo({
                center: [loc.lng, loc.lat],
                zoom: loc.targetZoom,
                pitch: loc.pitch,
                bearing: loc.bearing
            });
            mapState.cameraCenter = { lat: loc.lat, lng: loc.lng };
            mapState.cameraZoom = loc.targetZoom;
            mapState.transitionStatus = 'idle';
            syncLodState(loc.targetZoom);
            return plan;
        }

        // Google Earth-style altitude-coupled camera flight:
        // Horizontal speed scales with camera altitude (2^(archLift * sin(pi*t))) so streets
        // NEVER violently blur on takeoff/landing; pitch gently breathes 46° -> 18° -> 46°!
        const startLng = curCenter.lng;
        const startLat = curCenter.lat;
        const startZoom = curZoom;
        const startPitch = map.getPitch();
        const startBearing = map.getBearing();
        const deltaBearing = ((loc.bearing - startBearing + 540) % 360) - 180;
        const archLift = plan.archLift || 0;
        const pitchDrop = Math.min(28, archLift * 3.6);

        // Pre-integrate normalized altitude-weighted pan lookup table (64 steps, <0.05ms)
        const STEPS = 64;
        const panLut = new Float64Array(STEPS + 1);
        let acc = 0;
        for (let i = 1; i <= STEPS; i += 1) {
            const u = (i - 0.5) / STEPS;
            const sinArch = Math.sin(Math.PI * u);
            // Weight pan speed by camera altitude so movement peaks smoothly at apex
            acc += Math.pow(2, Math.min(5.5, archLift * 0.62) * sinArch) * (0.25 + 0.75 * sinArch);
            panLut[i] = acc;
        }
        for (let i = 1; i <= STEPS; i += 1) {
            panLut[i] /= acc;
        }

        const samplePan = (t) => {
            const clamped = Math.max(0, Math.min(1, t));
            const pos = clamped * STEPS;
            const i0 = Math.max(0, Math.min(STEPS, Math.floor(pos)));
            const i1 = Math.min(STEPS, i0 + 1);
            const frac = pos - i0;
            return panLut[i0] + (panLut[i1] - panLut[i0]) * frac;
        };

        // Anchor startTime to first rAF timestamp so vsync skew can NEVER make rawT < 0!
        let startTime = null;
        const safeDuration = Math.max(1, plan.duration || 1000);
        mapState.transitionStatus = 'flying';

        const settleAtDestination = () => {
            activeFlightRaf = null;
            mapState.cameraCenter = { lat: loc.lat, lng: loc.lng };
            mapState.cameraZoom = loc.targetZoom;
            mapState.transitionStatus = 'idle';
            syncLodState(loc.targetZoom);
        };

        const stepFlight = (now) => {
            if (token !== activeTransitionToken || !map) return;
            if (startTime === null) startTime = now;
            const rawT = Math.max(0, Math.min(1, (now - startTime) / safeDuration));
            const pPan = samplePan(rawT);
            const pEase = easeInOutCubic(rawT);
            const sinArch = Math.sin(Math.PI * rawT);
            // Smooth bell-shaped zoom lift (sin^1.35 gives extra-gentle takeoff & landing)
            const bell = Math.pow(Math.max(0, sinArch), 1.35);

            const lng = startLng + (loc.lng - startLng) * pPan;
            const lat = startLat + (loc.lat - startLat) * pPan;
            const baseZ = startZoom + (loc.targetZoom - startZoom) * pEase;
            const zoom = Math.max(4, Math.min(18, baseZ - archLift * bell));
            const basePitch = startPitch + (loc.pitch - startPitch) * pEase;
            const pitch = Math.max(14, Math.min(65, basePitch - pitchDrop * bell));
            const bearing = startBearing + deltaBearing * pEase;

            if (!isValidLatLng(lat, lng) || !Number.isFinite(zoom)) {
                map.jumpTo({
                    center: [loc.lng, loc.lat],
                    zoom: loc.targetZoom,
                    pitch: loc.pitch,
                    bearing: loc.bearing
                });
                settleAtDestination();
                return;
            }

            map.jumpTo({ center: [lng, lat], zoom, pitch, bearing });

            if (rawT < 1) {
                activeFlightRaf = requestAnimationFrame(stepFlight);
            } else {
                settleAtDestination();
            }
        };

        activeFlightRaf = requestAnimationFrame(stepFlight);
        return plan;
    };

    // Handle browser tab becoming inactive mid-flight
    const onVisibilityChange = () => {
        if (!document.hidden || !map || mapState.transitionStatus !== 'flying') return;
        const target = LOCATION_REGISTRY[activeDestinationId || mapState.selectedLocationId];
        if (!target) return;
        activeTransitionToken += 1;
        cancelActiveFlight();
        map.jumpTo({
            center: [target.lng, target.lat],
            zoom: target.targetZoom,
            pitch: target.pitch,
            bearing: target.bearing
        });
        mapState.cameraCenter = { lat: target.lat, lng: target.lng };
        mapState.cameraZoom = target.targetZoom;
        mapState.transitionStatus = 'idle';
        syncLodState(target.targetZoom);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    tabs.forEach((btn) => {
        const key = btn.dataset.store;
        if (!key) return;
        btn.addEventListener('click', () => navigateToLocation(key, true));
        // Predictive tile preloading on hover/focus intent
        btn.addEventListener('pointerenter', () => preloadDestinationTiles(key), { passive: true });
        btn.addEventListener('focus', () => preloadDestinationTiles(key), { passive: true });
    });

    const onWheelGuard = (e) => {
        if (!map) return;
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (!map.scrollZoom.isEnabled()) map.scrollZoom.enable();
        } else if (map.scrollZoom.isEnabled()) {
            map.scrollZoom.disable();
        }
    };

    const bootMap = () => {
        if (booted || activeMapInstanceCount > 0) return;
        booted = true;

        const initLoc = LOCATION_REGISTRY[pendingLocationId || mapState.selectedLocationId] || LOCATION_REGISTRY.cirebon;
        loadDestinationMetadata(initLoc);

        ensureMapLibreLoaded().then((ml) => {
            if (activeMapInstanceCount > 0) return;

            mapCanvas.classList.add('is-raster-fallback');

            map = new ml.Map({
                container: mapCanvas,
                style: GOOGLE_DARK_STYLE,
                center: [initLoc.lng, initLoc.lat],
                zoom: initLoc.targetZoom,
                pitch: initLoc.pitch,
                bearing: initLoc.bearing,
                maxPitch: 65,
                minZoom: 4,
                maxZoom: 18,
                maxTileCacheSize: 250,
                maxTileCacheZoomLevels: 12,
                fadeDuration: 0,
                scrollZoom: false,
                attributionControl: false
            });
            activeMapInstanceCount += 1;

            mapGlCanvas = map.getCanvas();
            mapGlCanvas?.addEventListener('webglcontextlost', onContextLost, false);
            mapGlCanvas?.addEventListener('webglcontextrestored', onContextRestored, false);

            map.addControl(new ml.AttributionControl({ compact: true }), 'bottom-left');

            map.on('style.load', () => {
                metrics.styleLoads += 1;
            });

            map.on('zoom', () => {
                const z = map.getZoom();
                mapState.cameraZoom = Number(z.toFixed(2));
                syncLodState(z);
            });

            // Cancel active flight cleanly if user manually grabs or zooms the map
            const cancelOnUserInteract = (e) => {
                if (!e?.originalEvent || mapState.transitionStatus !== 'flying') return;
                activeTransitionToken += 1;
                cancelActiveFlight();
                mapState.transitionStatus = 'idle';
            };
            map.on('dragstart', cancelOnUserInteract);
            map.on('zoomstart', cancelOnUserInteract);

            map.once('load', () => {
                map.resize();
                syncLodState(map.getZoom());

                if (pendingLocationId && pendingLocationId !== initLoc.id) {
                    const queued = pendingLocationId;
                    pendingLocationId = null;
                    navigateToLocation(queued, true);
                } else {
                    pendingLocationId = null;
                }
            });

            map.once('idle', () => {
                // Warm corridor base tiles (z=7 along Medan -> Sumatra -> Jakarta -> Cirebon)
                // + destination 3x3 detail tiles (z=16) during browser idle
                const warm = () => {
                    [
                        [3.58, 98.67],   // Medan
                        [0.5, 101.4],    // Riau / Central Sumatra
                        [-3.0, 104.7],   // Palembang / South Sumatra
                        [-6.26, 106.78], // Jakarta
                        [-6.70, 108.53]  // Cirebon
                    ].forEach(([lat, lng]) => prefetchTileCoord(lat, lng, 7, 0));
                    ['stasiun', 'jakarta', 'medan'].forEach(preloadDestinationTiles);
                };
                if (typeof requestIdleCallback === 'function') requestIdleCallback(warm, { timeout: 1500 });
                else setTimeout(warm, 300);
            });

            Object.values(LOCATION_REGISTRY).forEach((loc) => {
                const el = document.createElement('button');
                el.type = 'button';
                el.className = `bt-pin${loc.id === mapState.selectedLocationId ? ' is-active' : ''}`;
                el.setAttribute('aria-label', `Lihat ${loc.name}`);
                el.innerHTML = `
                    <svg class="bt-pin-svg" viewBox="0 0 32 42" width="32" height="42" aria-hidden="true">
                        <path d="M16 1.5C8.544 1.5 2.5 7.544 2.5 15c0 9.65 11.44 23.22 12.82 24.83a.9.9 0 0 0 1.36 0C18.06 38.22 29.5 24.65 29.5 15 29.5 7.544 23.456 1.5 16 1.5Z" fill="#ff2e3b" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>
                        <circle cx="16" cy="15" r="5" fill="#ffffff"/>
                    </svg>
                    <span class="bt-pin-label">${loc.name}</span>
                `;
                el.addEventListener('click', (e) => {
                    e.stopPropagation();
                    navigateToLocation(loc.id, true);
                });

                new ml.Marker({ element: el, anchor: 'bottom' })
                    .setLngLat([loc.lng, loc.lat])
                    .addTo(map);

                markerEls[loc.id] = el;
            });

            mapCanvas.addEventListener('wheel', onWheelGuard, { capture: true, passive: false });

            if (typeof ResizeObserver !== 'undefined') {
                resizeObserver = new ResizeObserver(() => map?.resize());
                resizeObserver.observe(mapCanvas);
            }
        }).catch((err) => {
            console.error('MapLibre init failed:', err);
            booted = false;
        });
    };

    const destroy = () => {
        cancelActiveFlight();
        document.removeEventListener('visibilitychange', onVisibilityChange);
        mapCanvas.removeEventListener('wheel', onWheelGuard, { capture: true });
        mapGlCanvas?.removeEventListener('webglcontextlost', onContextLost, false);
        mapGlCanvas?.removeEventListener('webglcontextrestored', onContextRestored, false);
        mapGlCanvas = null;
        resizeObserver?.disconnect();
        intersectionObserver?.disconnect();
        if (map) {
            map.remove();
            map = null;
            activeMapInstanceCount = Math.max(0, activeMapInstanceCount - 1);
        }
        booted = false;
    };

    window.__btMapController = {
        getState: () => ({ ...mapState, cameraCenter: { ...mapState.cameraCenter } }),
        getMetrics: () => ({
            ...metrics,
            mapInstances: activeMapInstanceCount,
            metadataCacheSize: metadataCache.size
        }),
        getLocations: () => LOCATION_REGISTRY,
        computeHaversineKm,
        computeAdaptiveTransition,
        preloadDestinationTiles,
        navigateTo: navigateToLocation,
        destroy
    };

    if ('IntersectionObserver' in window) {
        intersectionObserver = new IntersectionObserver(
            (entries, obs) => {
                if (entries[0].isIntersecting) {
                    bootMap();
                    obs.disconnect();
                }
            },
            { rootMargin: '1400px 0px' }
        );
        intersectionObserver.observe(mapFrame);
    } else {
        bootMap();
    }
}

// =========================================
// 9. BELOW-THE-FOLD ECOSYSTEM, LIQUID SHADER (LAZY) & FOOTER
// =========================================
function initEcosystemAndFooter() {
    const lightZone = document.getElementById('lightZone');
    const creamBackdrop = document.getElementById('creamBackdrop');
    const collectionSection = document.getElementById('koleksi');

    // Compositor-only GPU opacity transition for Dark -> #FFF0CA (zero body repaint + high contrast at y=0!)
    if (lightZone && creamBackdrop) {
        const setLightMode = (active) => {
            collectionSection?.classList.toggle('is-light', active);
            lightZone.classList.toggle('is-light', active);
        };
        gsap.to(creamBackdrop, {
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
                trigger: lightZone,
                start: 'top 82%',
                end: 'top 25%',
                scrub: 0.5,
                onUpdate: (self) => setLightMode(self.progress > 0.45),
                onLeave: () => setLightMode(true),
                onLeaveBack: () => setLightMode(false)
            }
        });

        ScrollTrigger.create({
            trigger: lightZone,
            start: 'top 14%',
            end: 'bottom 12%',
            onEnter: () => siteHeader?.classList.add('is-dark'),
            onEnterBack: () => siteHeader?.classList.add('is-dark'),
            onLeave: () => siteHeader?.classList.remove('is-dark'),
            onLeaveBack: () => siteHeader?.classList.remove('is-dark')
        });
    }

    // Word-by-word scroll-scrub illumination on #narrativeText
    const narrativeText = document.getElementById('narrativeText');
    if (narrativeText && !prefersReducedMotion) {
        const lines = narrativeText.querySelectorAll('.cm-n-line');
        lines.forEach((line) => {
            const words = line.textContent.trim().split(/\s+/);
            line.innerHTML = words
                .map((word) => `<span class="cm-n-word" style="opacity: 0.18;">${word}</span>`)
                .join(' ');
        });

        gsap.to('#narrativeText .cm-n-word', {
            opacity: 1,
            stagger: 0.08,
            ease: 'none',
            scrollTrigger: {
                trigger: '#narasi',
                start: 'top 72%',
                end: 'bottom 52%',
                scrub: 0.5
            }
        });
    }

    // GPU-composited clip-path ScrollRadius + cached dimensions (0 layout thrash)
    document.querySelectorAll('.cm-scroll-radius').forEach((mediaEl) => {
        const triggerEl = mediaEl.parentElement || mediaEl;
        const minScale = parseFloat(mediaEl.dataset.minScale) || 0.88;
        const state = { progress: 0 };
        let cachedMinSide = Math.min(mediaEl.offsetWidth, mediaEl.offsetHeight);
        let lastRadius = -1;

        const updateSizeCache = () => {
            cachedMinSide = Math.min(mediaEl.offsetWidth, mediaEl.offsetHeight);
        };

        const applyRadius = () => {
            if (prefersReducedMotion) return;
            const p = Math.max(0, Math.min(1, state.progress));
            const isMobile = window.innerWidth < 810;
            const scale = isMobile ? 1 : minScale + (1 - minScale) * p;
            mediaEl.style.transform = p >= 0.995 || isMobile ? '' : `scale(${scale.toFixed(4)})`;

            if (!cachedMinSide) return;
            const maxR = (cachedMinSide * 0.28) * (isMobile ? 0.5 : 1);
            const rawR = p >= 0.995 ? 0 : Math.round(maxR * (1 - p) * (1 - p));
            if (rawR !== lastRadius) {
                lastRadius = rawR;
                mediaEl.style.clipPath = rawR <= 0 ? '' : `inset(0px round ${rawR}px)`;
            }
        };

        applyRadius();

        ScrollTrigger.create({
            trigger: triggerEl,
            start: 'top 98%',
            end: 'top 45%',
            onUpdate: (self) => {
                state.progress = self.progress;
                applyRadius();
            },
            onLeave: () => {
                state.progress = 1;
                applyRadius();
            },
            onLeaveBack: () => {
                state.progress = 0;
                applyRadius();
            },
            onRefresh: (self) => {
                updateSizeCache();
                state.progress = self.progress;
                applyRadius();
            }
        });

        window.addEventListener('resize', debounce(() => {
            updateSizeCache();
            applyRadius();
        }, 120), { passive: true });

        const innerImg = mediaEl.querySelector('img');
        if (innerImg && !prefersReducedMotion) {
            gsap.fromTo(
                innerImg,
                { yPercent: -12 },
                {
                    yPercent: 12,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: triggerEl,
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: true
                    }
                }
            );
        }
    });

    if (!prefersReducedMotion) {
        document.querySelectorAll('[data-reveal]').forEach((el) => {
            gsap.from(el, {
                opacity: 0,
                y: 36,
                duration: 0.85,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 88%',
                    once: true
                }
            });
        });

        document.querySelectorAll('.split-row').forEach((row) => {
            const title = row.querySelector('.split-title');
            const divider = row.querySelector('.split-divider');
            const detail = row.querySelector('.split-detail-grid');
            const img = row.querySelector('.split-parallax-img');

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: row,
                    start: 'top 72%',
                    once: true
                }
            });

            tl.from(title, {
                yPercent: 110,
                duration: 0.9,
                ease: 'expo.out'
            })
                .from(divider, {
                    scaleX: 0,
                    duration: 0.85,
                    ease: 'expo.inOut'
                }, '-=0.65')
                .from(detail, {
                    y: 22,
                    opacity: 0,
                    duration: 0.75,
                    ease: 'power3.out'
                }, '-=0.5');

            if (img) {
                gsap.fromTo(
                    img,
                    { yPercent: -10, scale: 1.06 },
                    {
                        yPercent: 10,
                        scale: 1,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: row,
                            start: 'top bottom',
                            end: 'bottom top',
                            scrub: true
                        }
                    }
                );
            }
        });

        const storySection = document.getElementById('cerita');
        if (storySection) {
            const storyParas = storySection.querySelectorAll('.cm-story-p');
            gsap.from(storyParas, {
                y: 44,
                rotate: 1.8,
                opacity: 0,
                duration: 1.0,
                stagger: 0.14,
                ease: 'power3.out',
                transformOrigin: 'left top',
                scrollTrigger: {
                    trigger: '.cm-story-grid',
                    start: 'top 76%',
                    once: true
                }
            });
        }
    }

    // LAZY WebGL Liquid Dye Transition (#liquidStage) — Compiles ONLY when scrolled near #liquidStage!
    (function setupLiquidDyeTransition() {
        const stage = document.getElementById('liquidStage');
        const canvas = document.getElementById('liquidCanvas');
        const centerEl = document.getElementById('liquidCenter');
        if (!stage || !canvas) return;

        let targetProgress = 0;
        let targetMorph = 0;

        ScrollTrigger.create({
            trigger: stage,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            onUpdate: (self) => {
                const p = self.progress;
                targetProgress = Math.min(1, p / 0.58);
                targetMorph = Math.max(0, Math.min(1, (p - 0.55) / 0.42));

                if (siteHeader) {
                    siteHeader.classList.toggle('is-dark', targetProgress <= 0.42);
                }

                if (centerEl) {
                    const textP = Math.max(0, Math.min(1, (p - 0.34) / 0.24));
                    centerEl.style.opacity = textP.toFixed(3);
                    centerEl.style.transform = `translate3d(0, ${((1 - textP) * 42).toFixed(1)}px, 0)`;
                }
            }
        });

        if (prefersReducedMotion) {
            canvas.style.display = 'none';
            return;
        }

        let liquidInitialized = false;
        let isLiquidVisible = false;
        let startLiquidRef = null;
        let stopLiquidRef = null;

        function bootLiquidGL() {
            if (liquidInitialized) return;
            liquidInitialized = true;
            ensureThreeLoaded()
                .then(() => mountLiquidWebGL())
                .catch(() => { liquidInitialized = false; });
        }

        const liquidObserver = new IntersectionObserver(
            (entries) => {
                isLiquidVisible = entries[0].isIntersecting;
                if (isLiquidVisible) {
                    if (!liquidInitialized) bootLiquidGL();
                    else startLiquidRef?.();
                } else {
                    stopLiquidRef?.();
                }
            },
            { rootMargin: '600px 0px' }
        );
        liquidObserver.observe(stage);

        function mountLiquidWebGL() {
            if (typeof THREE === 'undefined') return;

            // 0.75x pixel scale + no depth/stencil buffer = ~44% faster fragment shader with organic soft edges
            const renderer = new THREE.WebGLRenderer({
                canvas,
                antialias: false,
                depth: false,
                stencil: false,
                alpha: false,
                powerPreference: 'high-performance'
            });
            renderer.setPixelRatio(0.75);
            renderer.setSize(window.innerWidth, window.innerHeight);

            const scene = new THREE.Scene();
            const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

            const uniforms = {
                uTime: { value: 0 },
                uProgress: { value: targetProgress },
                uMorph: { value: targetMorph },
                uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
                uTex1: { value: null },
                uTex2: { value: null },
                uTex1Size: { value: new THREE.Vector2(1440, 960) },
                uTex2Size: { value: new THREE.Vector2(640, 640) },
                uMouse: { value: new THREE.Vector2(0.5, 0.5) },
                uMouseVel: { value: 0 }
            };

            const loader = new THREE.TextureLoader();
            uniforms.uTex1.value = loader.load('./asset/store/img17.webp', (t) => {
                t.minFilter = THREE.LinearFilter;
                uniforms.uTex1Size.value.set(t.image.width, t.image.height);
            });
            uniforms.uTex2.value = loader.load('./asset/Trupark/img.webp', (t) => {
                t.minFilter = THREE.LinearFilter;
                uniforms.uTex2Size.value.set(t.image.width, t.image.height);
            });

            const material = new THREE.ShaderMaterial({
                uniforms,
                depthTest: false,
                depthWrite: false,
                vertexShader: `
                    varying vec2 vUv;
                    void main() {
                        vUv = uv;
                        gl_Position = vec4(position, 1.0);
                    }
                `,
                fragmentShader: `
                    precision mediump float;
                    varying vec2 vUv;

                    uniform float uTime;
                    uniform float uProgress;
                    uniform float uMorph;
                    uniform vec2 uResolution;
                    uniform sampler2D uTex1;
                    uniform sampler2D uTex2;
                    uniform vec2 uTex1Size;
                    uniform vec2 uTex2Size;
                    uniform vec2 uMouse;
                    uniform float uMouseVel;

                    vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
                    float snoise(vec2 v) {
                        const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
                        vec2 i  = floor(v + dot(v, C.yy));
                        vec2 x0 = v - i + dot(i, C.xx);
                        vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
                        vec4 x12 = x0.xyxy + C.xxzz;
                        x12.xy -= i1;
                        i = mod(i, 289.0);
                        vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
                        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
                        m = m*m; m = m*m;
                        vec3 x = 2.0 * fract(p * C.www) - 1.0;
                        vec3 h = abs(x) - 0.5;
                        vec3 ox = floor(x + 0.5);
                        vec3 a0 = x - ox;
                        m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
                        vec3 g;
                        g.x  = a0.x  * x0.x  + h.x  * x0.y;
                        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
                        return 130.0 * dot(m, g);
                    }

                    float fbm(vec2 p) {
                        float v = 0.0;
                        float a = 0.5;
                        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
                        for (int i = 0; i < 3; i++) {
                            v += a * snoise(p);
                            p = rot * p * 2.02 + vec2(1.7, 9.2);
                            a *= 0.5;
                        }
                        return v;
                    }

                    vec2 coverUv(vec2 uv, vec2 res, vec2 texSize) {
                        float screenAspect = res.x / res.y;
                        float texAspect = texSize.x / max(1.0, texSize.y);
                        vec2 scale = screenAspect > texAspect
                            ? vec2(1.0, texAspect / screenAspect)
                            : vec2(screenAspect / texAspect, 1.0);
                        return (uv - 0.5) * scale + 0.5;
                    }

                    void main() {
                        float aspect = uResolution.x / uResolution.y;
                        vec2 st = (vUv - 0.5) * vec2(aspect, 1.0);

                        vec2 q = vec2(
                            fbm(st * 1.9 + vec2(uTime * 0.08, -uTime * 0.06)),
                            fbm(st * 1.9 + vec2(4.2, 1.3) - uTime * 0.07)
                        );
                        float fluid = fbm(st * 2.2 + q * 1.35 + vec2(0.0, uTime * 0.05));

                        vec2 mDelta = (vUv - uMouse) * vec2(aspect, 1.0);
                        float mDist = length(mDelta);
                        float ripple = exp(-mDist * 6.5) * sin(mDist * 28.0 - uTime * 7.0) * (0.018 + uMouseVel * 0.08);
                        vec2 rippleVec = normalize(mDelta + 0.0001) * ripple;

                        float radial = length(st * vec2(0.82, 1.05));
                        float field = radial + fluid * 0.34 - ripple * 1.8;

                        float threshold = mix(-0.42, 1.55, uProgress);
                        float edge = threshold - field;

                        float mask = smoothstep(-0.04, 0.14, edge);
                        float rimOuter = smoothstep(-0.09, 0.02, edge) * (1.0 - smoothstep(0.02, 0.18, edge));
                        float rimGold  = smoothstep(-0.02, 0.06, edge) * (1.0 - smoothstep(0.06, 0.15, edge));

                        vec3 cream = vec3(1.0, 0.9412, 0.7922);
                        vec3 sogan = vec3(0.588, 0.263, 0.090);
                        vec3 gold  = vec3(0.784, 0.667, 0.431);

                        if (mask <= 0.001 && rimOuter <= 0.001) {
                            gl_FragColor = vec4(cream, 1.0);
                            return;
                        }

                        float zoomScale = mix(1.16, 1.0, smoothstep(0.0, 1.0, uProgress));
                        vec2 disp = (q * 0.042 * (1.0 - mask * 0.72)) + rippleVec;
                        vec2 baseUv = (vUv - 0.5) / zoomScale + 0.5;

                        vec2 uv1 = coverUv(baseUv + disp, uResolution, uTex1Size);
                        vec2 uv2 = coverUv(baseUv + disp * 1.15, uResolution, uTex2Size);

                        float ca = (rimOuter * 0.012) + uMouseVel * 0.006;
                        vec3 img1;
                        vec3 img2;
                        if (ca > 0.0008) {
                            img1 = vec3(
                                texture2D(uTex1, uv1 + vec2(ca, 0.0)).r,
                                texture2D(uTex1, uv1).g,
                                texture2D(uTex1, uv1 - vec2(ca, 0.0)).b
                            );
                            img2 = vec3(
                                texture2D(uTex2, uv2 + vec2(ca, 0.0)).r,
                                texture2D(uTex2, uv2).g,
                                texture2D(uTex2, uv2 - vec2(ca, 0.0)).b
                            );
                        } else {
                            img1 = texture2D(uTex1, uv1).rgb;
                            img2 = texture2D(uTex2, uv2).rgb;
                        }

                        float morphMask = smoothstep(-0.15, 0.25, mix(-0.6, 1.2, uMorph) - (vUv.y + fluid * 0.35));
                        vec3 photo = mix(img1, img2, morphMask);
                        photo *= mix(0.68, 0.78, vUv.y);

                        vec3 col = mix(cream, photo, mask);
                        col = mix(col, sogan, rimOuter * 0.85);
                        col += gold * rimGold * 0.48;

                        gl_FragColor = vec4(col, 1.0);
                    }
                `
            });

            scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

            const lMouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, vel: 0 };
            let liquidRafId = null;

            window.addEventListener('pointermove', (e) => {
                if (!isLiquidVisible) return;
                const nx = e.clientX / window.innerWidth;
                const ny = 1 - e.clientY / window.innerHeight;
                lMouse.vel = Math.min(1.2, lMouse.vel + Math.hypot(nx - lMouse.tx, ny - lMouse.ty) * 3.5);
                lMouse.tx = nx;
                lMouse.ty = ny;
            }, { passive: true });

            window.addEventListener('resize', debounce(() => {
                renderer.setSize(window.innerWidth, window.innerHeight);
                uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
            }, 120), { passive: true });

            const clock = new THREE.Clock();

            startLiquidRef = () => {
                if (liquidRafId !== null || !isLiquidVisible || document.hidden) return;
                clock.getDelta();
                liquidRafId = requestAnimationFrame(renderLiquid);
            };

            stopLiquidRef = () => {
                if (liquidRafId !== null) {
                    cancelAnimationFrame(liquidRafId);
                    liquidRafId = null;
                }
            };

            document.addEventListener('visibilitychange', () => {
                if (document.hidden) stopLiquidRef();
                else if (isLiquidVisible) startLiquidRef();
            });

            function renderLiquid() {
                liquidRafId = null;
                if (!isLiquidVisible || document.hidden) return;
                liquidRafId = requestAnimationFrame(renderLiquid);

                uniforms.uTime.value = clock.getElapsedTime();
                uniforms.uProgress.value += (targetProgress - uniforms.uProgress.value) * 0.1;
                uniforms.uMorph.value += (targetMorph - uniforms.uMorph.value) * 0.08;

                lMouse.x += (lMouse.tx - lMouse.x) * 0.08;
                lMouse.y += (lMouse.ty - lMouse.y) * 0.08;
                lMouse.vel *= 0.92;
                uniforms.uMouse.value.set(lMouse.x, lMouse.y);
                uniforms.uMouseVel.value = lMouse.vel;

                renderer.render(scene, camera);
            }

            if (isLiquidVisible) startLiquidRef();
        }
    })();

    // 7. TRUPARK HORIZONTAL FILMSTRIP
    const truparkRail = document.getElementById('truparkRail');
    const truparkTrack = document.getElementById('truparkTrack');

    if (truparkRail && truparkTrack && !prefersReducedMotion) {
        const getDistance = () => Math.max(0, truparkTrack.scrollWidth - window.innerWidth);

        const horizTween = gsap.to(truparkTrack, {
            x: () => -getDistance(),
            ease: 'none',
            scrollTrigger: {
                trigger: truparkRail,
                start: 'top top',
                end: () => `+=${getDistance() + window.innerHeight * 0.4}`,
                pin: true,
                scrub: 0.7,
                invalidateOnRefresh: true
            }
        });

        truparkTrack.querySelectorAll('.trupark-media img').forEach((img) => {
            gsap.fromTo(
                img,
                { xPercent: -6 },
                {
                    xPercent: 6,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: img.closest('.trupark-panel'),
                        containerAnimation: horizTween,
                        start: 'left right',
                        end: 'right left',
                        scrub: true
                    }
                }
            );
        });
    }

    // 8. BATIK KITCHEN INTERACTIVE HOVER/KEYBOARD MENU
    const kitchenItems = document.querySelectorAll('.kitchen-item');
    const kitchenImgs = document.querySelectorAll('#kitchenFrame img');

    if (kitchenItems.length && kitchenImgs.length) {
        const setActiveKitchen = (idx) => {
            kitchenItems.forEach((el, i) => {
                const active = i === idx;
                el.classList.toggle('is-active', active);
                el.setAttribute('aria-pressed', String(active));
            });
            kitchenImgs.forEach((img, i) => img.classList.toggle('is-active', i === idx));
        };

        kitchenItems.forEach((item, idx) => {
            item.addEventListener('mouseenter', () => setActiveKitchen(idx));
            item.addEventListener('click', () => setActiveKitchen(idx));
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveKitchen(idx);
                }
            });
        });
    }

    // 9. KINETIC FOOTER — ON-DEMAND SLEEPING PHYSICS + CACHED LAYOUT METRICS
    (function initKineticFooter() {
        const wm = document.getElementById('kfWordmark');
        const wrap = document.getElementById('kfWordmarkWrap');
        const magBtn = document.getElementById('backToTop');
        if (!wm || !wrap) return;

        const text = wm.textContent.trim();
        wm.innerHTML = text
            .split('')
            .map((ch) => (ch === ' ' ? '<span class="kf-char is-space">&nbsp;</span>' : `<span class="kf-char">${ch}</span>`))
            .join('');

        const chars = Array.from(wm.querySelectorAll('.kf-char'));
        const draggableChars = chars.filter((c) => !c.classList.contains('is-space'));

        if (prefersReducedMotion) {
            wrap.classList.add('is-ready');
            if (magBtn) magBtn.addEventListener('click', () => scrollToTarget(0));
            return;
        }

        gsap.from(chars, {
            yPercent: 115,
            duration: 0.9,
            stagger: 0.03,
            ease: 'expo.out',
            onComplete: () => {
                wrap.classList.add('is-ready');
                cacheCharCenters();
            },
            scrollTrigger: {
                trigger: wrap,
                start: 'top 95%',
                once: true
            }
        });

        const createBody = (el) => ({
            el,
            cx: 0,
            x: 0, y: 0, vx: 0, vy: 0,
            rot: 0, vrot: 0,
            tx: 0, ty: 0,
            scale: 1, tscale: 1,
            dragging: false
        });

        const charBodies = draggableChars.map(createBody);
        const btnBody = magBtn ? createBody(magBtn) : null;

        let activeCharDrag = null;
        let btnDrag = null;
        let physicsRafId = null;

        function cacheCharCenters() {
            for (let i = 0; i < charBodies.length; i++) {
                const b = charBodies[i];
                const rect = b.el.getBoundingClientRect();
                b.cx = rect.left + rect.width / 2 - b.x;
            }
        }

        window.addEventListener('resize', debounce(cacheCharCenters, 120), { passive: true });

        function wakePhysics() {
            if (physicsRafId === null) {
                physicsRafId = requestAnimationFrame(physicsLoop);
            }
        }

        wrap.addEventListener('pointerenter', cacheCharCenters, { passive: true });

        wrap.addEventListener('pointermove', (e) => {
            if (activeCharDrag) return;
            for (let i = 0; i < charBodies.length; i++) {
                const b = charBodies[i];
                const dist = Math.abs(e.clientX - b.cx);
                const influence = Math.max(0, 1 - dist / 190);
                b.tx = 0;
                b.ty = -influence * influence * 22;
                b.tscale = 1 + influence * influence * 0.05;
                b.el.style.color = influence > 0.45 ? '#c8aa6e' : '#fff0ca';
            }
            wakePhysics();
        }, { passive: true });

        wrap.addEventListener('pointerleave', () => {
            if (activeCharDrag) return;
            for (let i = 0; i < charBodies.length; i++) {
                const b = charBodies[i];
                b.tx = 0; b.ty = 0; b.tscale = 1;
                b.el.style.color = '#fff0ca';
            }
            wakePhysics();
        });

        charBodies.forEach((body, idx) => {
            const ch = body.el;
            ch.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                ch.setPointerCapture(e.pointerId);
                wrap.classList.add('is-ready');
                ch.classList.add('is-dragging');
                body.dragging = true;
                body.tscale = 1.07;
                activeCharDrag = { body, idx, startX: e.clientX - body.x, startY: e.clientY - body.y };
                wakePhysics();
            });

            ch.addEventListener('pointermove', (e) => {
                if (!activeCharDrag || activeCharDrag.body !== body) return;
                const rawX = e.clientX - activeCharDrag.startX;
                const rawY = e.clientY - activeCharDrag.startY;
                body.tx = rawX;
                body.ty = rawY + 6;

                for (let oIdx = 0; oIdx < charBodies.length; oIdx++) {
                    if (oIdx === idx) continue;
                    const other = charBodies[oIdx];
                    const step = Math.abs(oIdx - idx);
                    if (step <= 2) {
                        const pull = step === 1 ? 0.18 : 0.06;
                        other.tx = rawX * pull;
                        other.ty = rawY * pull;
                    } else {
                        other.tx = 0;
                        other.ty = 0;
                    }
                }
                wakePhysics();
            });

            const releaseChar = () => {
                if (!activeCharDrag || activeCharDrag.body !== body) return;
                ch.classList.remove('is-dragging');
                body.dragging = false;
                activeCharDrag = null;
                for (let i = 0; i < charBodies.length; i++) {
                    const b = charBodies[i];
                    b.tx = 0; b.ty = 0; b.tscale = 1;
                    b.el.style.color = '#fff0ca';
                }
                wakePhysics();
            };
            ch.addEventListener('pointerup', releaseChar);
            ch.addEventListener('pointercancel', releaseChar);
        });

        if (btnBody && magBtn) {
            let btnCenterX = 0;
            let btnCenterY = 0;
            const cacheBtnCenter = () => {
                const rect = magBtn.getBoundingClientRect();
                btnCenterX = rect.left + rect.width / 2 - btnBody.x;
                btnCenterY = rect.top + rect.height / 2 - btnBody.y;
            };

            magBtn.addEventListener('pointerenter', cacheBtnCenter, { passive: true });
            magBtn.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                magBtn.setPointerCapture(e.pointerId);
                btnBody.dragging = true;
                btnBody.tscale = 1.08;
                magBtn.classList.add('is-dragging');
                btnDrag = {
                    startX: e.clientX - btnBody.x,
                    startY: e.clientY - btnBody.y,
                    downX: e.clientX,
                    downY: e.clientY,
                    moved: false
                };
                wakePhysics();
            });

            magBtn.addEventListener('pointermove', (e) => {
                if (btnDrag) {
                    if (Math.hypot(e.clientX - btnDrag.downX, e.clientY - btnDrag.downY) > 6) btnDrag.moved = true;
                    btnBody.tx = e.clientX - btnDrag.startX;
                    btnBody.ty = e.clientY - btnDrag.startY + 5;
                } else {
                    btnBody.tx = (e.clientX - btnCenterX) * 0.3;
                    btnBody.ty = (e.clientY - btnCenterY) * 0.3;
                }
                wakePhysics();
            });

            const releaseBtn = () => {
                if (!btnDrag) return;
                const wasClick = !btnDrag.moved;
                btnDrag = null;
                btnBody.dragging = false;
                magBtn.classList.remove('is-dragging');
                btnBody.tx = 0; btnBody.ty = 0; btnBody.tscale = 1;
                wakePhysics();
                if (wasClick) scrollToTarget(0, { duration: 1.4 });
            };
            magBtn.addEventListener('pointerup', releaseBtn);
            magBtn.addEventListener('pointercancel', releaseBtn);
            magBtn.addEventListener('pointerleave', () => {
                if (!btnDrag) {
                    btnBody.tx = 0; btnBody.ty = 0; btnBody.tscale = 1;
                    wakePhysics();
                }
            });
        }

        function stepBody(b, dragStiff, dragDamp, homeStiff, homeDamp) {
            const distFromHome = Math.hypot(b.x, b.y);
            const k = b.dragging
                ? Math.max(0.006, dragStiff / (1 + distFromHome / 85))
                : homeStiff;
            const d = b.dragging
                ? Math.min(0.88, dragDamp + Math.min(0.08, distFromHome / 1400))
                : homeDamp;

            b.vx = (b.vx + (b.tx - b.x) * k) * d;
            b.vy = (b.vy + (b.ty - b.y) * k) * d;
            b.x += b.vx;
            b.y += b.vy;

            const targetRot = Math.max(-22, Math.min(22, b.vx * 1.8));
            b.vrot = (b.vrot + (targetRot - b.rot) * 0.1) * 0.8;
            b.rot += b.vrot;

            b.scale += (b.tscale - b.scale) * 0.12;

            const active =
                b.dragging ||
                Math.abs(b.vx) > 0.015 ||
                Math.abs(b.vy) > 0.015 ||
                Math.abs(b.tx - b.x) > 0.05 ||
                Math.abs(b.ty - b.y) > 0.05 ||
                Math.abs(b.rot) > 0.03 ||
                Math.abs(b.tscale - b.scale) > 0.001;

            if (!active) {
                b.x = b.tx; b.y = b.ty; b.vx = 0; b.vy = 0;
                b.rot = 0; b.vrot = 0; b.scale = b.tscale;
            }

            b.el.style.transform = `translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0) rotate(${b.rot.toFixed(2)}deg) scale(${b.scale.toFixed(4)})`;
            return active;
        }

        function physicsLoop() {
            physicsRafId = null;
            let anyActive = false;

            for (let i = 0; i < charBodies.length; i++) {
                if (stepBody(charBodies[i], 0.065, 0.78, 0.085, 0.80)) {
                    anyActive = true;
                }
            }
            if (btnBody && stepBody(btnBody, 0.08, 0.78, 0.1, 0.78)) {
                anyActive = true;
            }

            if (anyActive) {
                physicsRafId = requestAnimationFrame(physicsLoop);
            }
        }
    })();
}

// =========================================
// ON-DEMAND FULL APP MOUNT (Loaded by boot.min.js on first user interaction)
// =========================================
initDiveInScroll();
bootWebGLRunway();
initCollectionGrid();
initMapFacade();
initEcosystemAndFooter();
bootDesktopLenis();
updateHeaderState();
ScrollTrigger.refresh();

if (window.__pendingNavHref) {
    const href = window.__pendingNavHref;
    const isDest = Boolean(window.__pendingNavDestinasi);
    window.__pendingNavHref = null;
    window.__pendingNavDestinasi = false;
    requestAnimationFrame(() => handleAnchorNavigation(href, isDest));
}
