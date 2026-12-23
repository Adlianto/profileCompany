// Maket 3D Komplek Rumah Ningrat — Lazy-Loaded ES Module
export function bootstrap3D(THREE) {
    if (!THREE) return;
    const viewport = document.getElementById('viewport');
    const scrollTrack = document.getElementById('scroll-track');
    if (!viewport || !scrollTrack) return;

// =========================================
        // 1. KONFIGURASI PALET & TAHAPAN KONSTRUKSI
        // =========================================
        const PALETTE = {
            skyMorning: '#E7EEF5',
            skyGolden: '#F3E7DA',
            ground: '#D5DCE2',
            gravel: '#AEB6BE',
            pavingRoad: '#C9BFB2',
            joggingRed: '#D9534F',
            joggingEdge: '#B8D4B8',
            curbYellow: '#EAB308',
            curbBlack: '#1E293B',
            brickRaw: '#B85D43',
            concreteRaw: '#94A3B8',
            steelTruss: '#CBD5E1',
            wallWhite: '#F8FAFC',
            roofDark: '#1E242B',
            glassTint: '#2C3E50',
            mullionWhite: '#FFFFFF',
            grassGreen: '#4E7A4B',
            treeGreen1: '#3B6E47',
            treeGreen2: '#528A58',
            treeTrunk: '#6B5344',
            gymRed: '#DC2626',
            gymYellow: '#FACC15',
            binGreen: '#16A34A',
            binYellow: '#FACC15',
            binRed: '#DC2626',
            brandBlue: '#125B9A',
        };

        const clamp01 = (v) => Math.min(1, Math.max(0, v));
        const smooth = (t) => t * t * (3 - 2 * t);

        // =========================================
        // 2. PROCEDURAL CANVAS TEXTURES (0 KB NETWORK)
        // =========================================
        function createCanvasTexture(size, drawFn, repeatX = 1, repeatY = 1) {
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            drawFn(ctx, size);
            const tex = new THREE.CanvasTexture(canvas);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(repeatX, repeatY);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = 4;
            return tex;
        }

        function createTextures() {
            // 1. Genteng Hitam Bergelombang (Roof Tile Texture)
            const roofTex = createCanvasTexture(256, (ctx, s) => {
                ctx.fillStyle = '#20262E';
                ctx.fillRect(0, 0, s, s);
                const rows = 8;
                const cols = 10;
                const rh = s / rows;
                const cw = s / cols;
                for (let r = 0; r < rows; r++) {
                    const y = r * rh;
                    const grad = ctx.createLinearGradient(0, y, 0, y + rh);
                    grad.addColorStop(0, '#2F3843');
                    grad.addColorStop(0.75, '#1D232A');
                    grad.addColorStop(1, '#11151A');
                    ctx.fillStyle = grad;
                    ctx.fillRect(0, y, s, rh);

                    ctx.fillStyle = 'rgba(255,255,255,0.055)';
                    for (let c = 0; c < cols; c++) {
                        ctx.fillRect(c * cw + cw * 0.25, y + 2, cw * 0.35, rh - 5);
                    }
                    ctx.fillStyle = 'rgba(0,0,0,0.45)';
                    ctx.fillRect(0, y + rh - 2, s, 2);
                }
            }, 3, 2);

            // 2. Jalan Paving Block (Beige/Warm Grey Interlocking)
            const pavingTex = createCanvasTexture(256, (ctx, s) => {
                ctx.fillStyle = '#C9BFB3';
                ctx.fillRect(0, 0, s, s);
                const rows = 12;
                const cols = 6;
                const rh = s / rows;
                const cw = s / cols;
                for (let r = 0; r < rows; r++) {
                    const offset = (r % 2) * (cw * 0.5);
                    for (let c = -1; c <= cols; c++) {
                        const shade = ((r * 7 + c * 13) % 5) * 4 - 8;
                        ctx.fillStyle = `rgb(${201 + shade}, ${191 + shade}, ${178 + shade})`;
                        ctx.fillRect(c * cw + offset + 1, r * rh + 1, cw - 2, rh - 2);
                    }
                }
            }, 14, 3);

            // 3. Jogging Track & Plaza Paving Merah (Terracotta Brick Paving)
            const redPavingTex = createCanvasTexture(256, (ctx, s) => {
                ctx.fillStyle = '#B94844';
                ctx.fillRect(0, 0, s, s);
                const rows = 10;
                const cols = 5;
                const rh = s / rows;
                const cw = s / cols;
                for (let r = 0; r < rows; r++) {
                    const offset = (r % 2) * (cw * 0.5);
                    for (let c = -1; c <= cols; c++) {
                        const v = ((r * 11 + c * 5) % 4) * 5 - 7;
                        ctx.fillStyle = `rgb(${214 + v}, ${88 + v}, ${82 + v})`;
                        ctx.fillRect(c * cw + offset + 1.2, r * rh + 1.2, cw - 2.4, rh - 2.4);
                    }
                }
            }, 10, 2);

            // 4. Kerikil Carport / Gravel (Foto 1 & 4)
            const gravelTex = createCanvasTexture(256, (ctx, s) => {
                ctx.fillStyle = '#9EA6AE';
                ctx.fillRect(0, 0, s, s);
                let seed = 42;
                const rand = () => {
                    seed = (seed * 1664525 + 1013904223) % 4294967296;
                    return seed / 4294967296;
                };
                for (let i = 0; i < 1600; i++) {
                    const x = rand() * s;
                    const y = rand() * s;
                    const rad = 1 + rand() * 2.2;
                    const c = 125 + Math.floor(rand() * 65);
                    ctx.fillStyle = `rgb(${c},${c + 2},${c + 5})`;
                    ctx.fillRect(x, y, rad, rad);
                }
            }, 2, 2);

            // 5. Kanstin Hitam-Kuning (Black & Yellow Striped Curb)
            const curbTex = createCanvasTexture(256, (ctx, s) => {
                ctx.fillStyle = '#1E293B';
                ctx.fillRect(0, 0, s, s);
                ctx.fillStyle = '#EAB308';
                ctx.fillRect(0, 0, s / 2, s);
            }, 22, 1);

            // 6. Pagar Wiremesh Putih (White Steel Mesh Gate)
            const wiremeshTex = createCanvasTexture(128, (ctx, s) => {
                ctx.clearRect(0, 0, s, s);
                ctx.strokeStyle = '#E2E8F0';
                ctx.lineWidth = 3;
                const step = 16;
                for (let i = 0; i <= s; i += step) {
                    ctx.beginPath();
                    ctx.moveTo(i, 0);
                    ctx.lineTo(i, s);
                    ctx.stroke();
                    ctx.beginPath();
                    ctx.moveTo(0, i);
                    ctx.lineTo(s, i);
                    ctx.stroke();
                }
            }, 3, 1.4);

            return { roofTex, pavingTex, redPavingTex, gravelTex, curbTex, wiremeshTex };
        }

        // =========================================
        // 3. HELPER GEOMETRI PROSEDURAL
        // =========================================
        function box(x0, x1, y0, y1, z0, z1) {
            const w = Math.max(0.001, Math.abs(x1 - x0));
            const h = Math.max(0.001, Math.abs(y1 - y0));
            const d = Math.max(0.001, Math.abs(z1 - z0));
            const geo = new THREE.BoxGeometry(w, h, d);
            geo.translate((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
            return geo;
        }

        function prismX(profile2D, x0, x1) {
            const shape = new THREE.Shape(profile2D.map(([z, y]) => new THREE.Vector2(z, y)));
            const geo = new THREE.ExtrudeGeometry(shape, {
                depth: Math.abs(x1 - x0),
                bevelEnabled: false,
                curveSegments: 1,
            });
            geo.rotateY(-Math.PI / 2);
            geo.translate(Math.max(x0, x1), 0, 0);
            return geo;
        }

        function mergeGeometries(geometries) {
            const nonIndexed = geometries.map((g) => (g.index ? g.toNonIndexed() : g.clone()));
            let totalVerts = 0;
            for (const g of nonIndexed) {
                totalVerts += g.attributes.position.count;
            }

            const positions = new Float32Array(totalVerts * 3);
            const normals = new Float32Array(totalVerts * 3);
            const uvs = new Float32Array(totalVerts * 2);
            let offset = 0;

            for (const g of nonIndexed) {
                if (!g.attributes.normal) g.computeVertexNormals();
                const count = g.attributes.position.count;
                positions.set(g.attributes.position.array, offset * 3);
                normals.set(g.attributes.normal.array, offset * 3);
                if (g.attributes.uv) {
                    uvs.set(g.attributes.uv.array, offset * 2);
                }
                offset += count;
                g.dispose();
            }

            const merged = new THREE.BufferGeometry();
            merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
            merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
            return merged;
        }

        // =========================================
        // 4. ARSITEKTUR UNIT RUMAH NINGRAT (1 LANTAI)
        //    Referensi Foto 1-6:
        //    - Lebar kavling 6.0m (x: -3.0 .. +3.0), Panjang 10.0m (z: -5.0 .. +5.0)
        //    - Fasad menghadap +Z (ke arah jalan boulevard)
        //    - 2 Bay bertingkat:
        //      * Bay Kiri (x: -3.0 .. 0.0): Kamar tidur depan (dinding tali air + jendela kotak besar)
        //      * Bay Kanan (x: 0.0 .. +3.0): Teras masuk (maju sedikit, kanopi dak putih, boven atas, pintu + jendela)
        //    - Atap pelana hitam bertingkat + sopi-sopi putih pembatas unit
        //    - Pagar depan motif balok + gerbang wiremesh putih + carport kerikil + taman depan
        // =========================================
        function buildRumahNingratParts() {
            const T = 0.16;

            // --- TAHAP 1: Sloof & Pondasi Lantai ---
            const foundationGeos = [
                box(-3.0, 3.0, 0.0, 0.24, -4.85, 0.55), // Slab utama bangunan
                box(0.0, 3.0, 0.0, 0.24, 0.55, 1.35),   // Slab teras depan (bay kanan maju)
                box(-3.0, 3.0, 0.0, 0.16, -4.95, -4.75), // Sloof tembok belakang
            ];

            // --- TAHAP 2: Dinding Struktur & Bata (sebelum cat putih) + Tembok Belakang ---
            const wallGeos = [
                // Dinding Kiri & Kanan (party wall)
                box(-3.0, -3.0 + T, 0.24, 3.45, -4.85, 0.95),
                box(3.0 - T, 3.0, 0.24, 3.65, -4.85, 1.40),
                // Dinding Tengah Pembatas Bay (maju ke teras)
                box(-0.08, 0.08, 0.24, 3.55, -4.85, 1.35),
                // Dinding Belakang Rumah + Tembok Belakang Kavling (Bonus Tembok Belakang)
                box(-3.0, 3.0, 0.24, 3.45, -4.85, -4.85 + T),
                box(-3.0, -2.84, 0.24, 2.35, -5.0, -4.85),
                box(2.84, 3.0, 0.24, 2.35, -5.0, -4.85),

                // Fasad Bay Kiri (Kamar Depan, z = 0.45) dengan lubang jendela x: -2.15 .. -0.85, y: 0.95 .. 2.45
                box(-3.0, -2.15, 0.24, 3.45, 0.45 - T, 0.45),
                box(-0.85, 0.0, 0.24, 3.45, 0.45 - T, 0.45),
                box(-2.15, -0.85, 0.24, 0.95, 0.45 - T, 0.45),
                box(-2.15, -0.85, 2.45, 3.45, 0.45 - T, 0.45),

                // Fasad Bay Kanan (Ruang Tamu, z = 0.85) dengan lubang pintu (x: 0.35..1.25, y: 0.24..2.38)
                // & lubang jendela (x: 1.50..2.58, y: 0.92..2.38) + boven (x: 1.0..2.0, y: 2.75..3.15)
                box(0.0, 0.35, 0.24, 3.65, 0.85 - T, 0.85),
                box(1.25, 1.50, 0.24, 2.38, 0.85 - T, 0.85),
                box(2.58, 3.0, 0.24, 3.65, 0.85 - T, 0.85),
                box(1.50, 2.58, 0.24, 0.92, 0.85 - T, 0.85),
                box(0.35, 2.58, 2.38, 2.75, 0.85 - T, 0.85),
                box(0.35, 1.0, 2.75, 3.15, 0.85 - T, 0.85),
                box(2.0, 2.58, 2.75, 3.15, 0.85 - T, 0.85),
                box(0.35, 2.58, 3.15, 3.65, 0.85 - T, 0.85),

                // Pilar Teras Samping & Kiri (khas Foto 2 & 3)
                box(-2.96, -2.68, 0.24, 3.45, 0.45, 0.72),
                box(2.74, 3.0, 0.24, 3.65, 0.85, 1.48),

                // Gable / Segitiga Sopi-Sopi Kiri, Tengah & Kanan (menonjol di atas atap, Foto 1, 4, 5, 6)
                prismX([
                    [-4.85, 3.45],
                    [0.95, 3.45],
                    [-1.95, 5.18],
                ], -3.0, -2.82),
                prismX([
                    [-4.85, 3.55],
                    [1.45, 3.55],
                    [-1.70, 5.45],
                ], -0.09, 0.09),
                prismX([
                    [-4.85, 3.65],
                    [1.52, 3.65],
                    [-1.65, 5.52],
                ], 2.82, 3.0),
            ];

            // --- TAHAP 3A: Rangka Atap Baja Ringan (muncul sementara saat konstruksi) ---
            const trussGeos = [];
            [-2.4, -1.5, -0.6, 0.6, 1.5, 2.4].forEach((x) => {
                trussGeos.push(box(x - 0.04, x + 0.04, 3.45, 3.56, -4.7, 1.1));
                trussGeos.push(box(x - 0.04, x + 0.04, 3.56, 5.05, -1.82, -1.74));
            });
            for (let z = -4.5; z <= 0.9; z += 0.9) {
                const y = 3.55 + (1 - Math.abs(z + 1.8) / 3.1) * 1.55;
                trussGeos.push(box(-2.85, 2.85, y, y + 0.06, z - 0.04, z + 0.04));
            }

            // --- TAHAP 3B: Atap Pelana Genteng Hitam Bertingkat (2 ketinggian seperti Foto 2, 3, 4, 5) ---
            const roofDarkGeos = [
                // Atap Bay Kiri (sedikit lebih rendah, z: -4.95 .. 1.15)
                prismX([
                    [-4.95, 3.32],
                    [-1.95, 5.05],
                    [-1.95, 5.20],
                    [-4.95, 3.47],
                ], -2.84, -0.08),
                prismX([
                    [-1.95, 5.05],
                    [1.15, 3.26],
                    [1.15, 3.41],
                    [-1.95, 5.20],
                ], -2.84, -0.08),

                // Atap Bay Kanan (lebih tinggi & lebih maju ke depan, z: -4.95 .. 1.68)
                prismX([
                    [-4.95, 3.52],
                    [-1.65, 5.36],
                    [-1.65, 5.52],
                    [-4.95, 3.68],
                ], 0.08, 2.84),
                prismX([
                    [-1.65, 5.36],
                    [1.68, 3.52],
                    [1.68, 3.68],
                    [-1.65, 5.52],
                ], 0.08, 2.84),
            ];

            // --- TAHAP 4A: Detail Fasad Putih (Kanopi Dak Teras, Topi Jendela, Lisplang, Tali Air) ---
            const trimWhiteGeos = [
                // Kanopi Dak Teras Bay Kanan (khas Foto 2, 3, 4)
                box(0.04, 2.86, 2.48, 2.62, 0.85, 1.72),
                // Topi & Ambang Jendela Bay Kiri
                box(-2.30, -0.70, 2.46, 2.58, 0.45, 0.72),
                box(-2.26, -0.74, 0.88, 0.96, 0.45, 0.62),
                // Lisplang Depan Putih (bawah atap bay kiri & kanan)
                box(-2.86, -0.06, 3.16, 3.36, 1.08, 1.20),
                box(0.06, 2.86, 3.40, 3.62, 1.60, 1.72),
                // Garis Tali Air Horizontal Dekoratif pada Fasad Bay Kiri (Foto 2 & 3)
                box(-2.68, -0.10, 1.35, 1.39, 0.45, 0.48),
                box(-2.68, -0.10, 1.85, 1.89, 0.45, 0.48),
                box(-2.68, -0.10, 2.35, 2.39, 0.45, 0.48),
                box(-2.68, -0.10, 2.85, 2.89, 0.45, 0.48),
                // Pintu Panel Putih Utama
                box(0.38, 1.22, 0.26, 2.36, 0.74, 0.82),
                // Bingkai & Kisi Kusen Jendela Putih (Bay Kiri: 2 daun x grid 3 baris)
                box(-2.15, -0.85, 0.95, 1.02, 0.36, 0.48),
                box(-2.15, -0.85, 2.38, 2.45, 0.36, 0.48),
                box(-2.15, -2.08, 0.95, 2.45, 0.36, 0.48),
                box(-0.92, -0.85, 0.95, 2.45, 0.36, 0.48),
                box(-1.54, -1.46, 0.95, 2.45, 0.36, 0.48),
                box(-2.08, -0.92, 1.43, 1.48, 0.40, 0.47),
                box(-2.08, -0.92, 1.91, 1.96, 0.40, 0.47),
                // Bingkai & Kisi Kusen Jendela Putih (Bay Kanan)
                box(1.50, 2.58, 0.92, 0.99, 0.76, 0.88),
                box(1.50, 2.58, 2.31, 2.38, 0.76, 0.88),
                box(1.50, 1.57, 0.92, 2.38, 0.76, 0.88),
                box(2.51, 2.58, 0.92, 2.38, 0.76, 0.88),
                box(2.01, 2.07, 0.92, 2.38, 0.76, 0.88),
                box(1.57, 2.51, 1.38, 1.43, 0.80, 0.87),
                box(1.57, 2.51, 1.85, 1.90, 0.80, 0.87),
                // Bingkai Boven / Ventilasi Atas Kanopi (Foto 2, 3, 4)
                box(1.0, 2.0, 2.75, 2.81, 0.78, 0.89),
                box(1.0, 2.0, 3.09, 3.15, 0.78, 0.89),
                box(1.0, 1.06, 2.75, 3.15, 0.78, 0.89),
                box(1.94, 2.0, 2.75, 3.15, 0.78, 0.89),
                box(1.47, 1.53, 2.75, 3.15, 0.78, 0.89),
                box(1.06, 1.94, 2.93, 2.98, 0.80, 0.88),
            ];

            // --- TAHAP 4B: Kaca Jendela Gelap & Handle Pintu ---
            const glassGeos = [
                box(-2.08, -0.92, 1.02, 2.38, 0.39, 0.42),
                box(1.57, 2.51, 0.99, 2.31, 0.79, 0.82),
                box(1.06, 1.94, 2.81, 3.09, 0.80, 0.83),
            ];

            // --- TAHAP 5A: Pagar Tembok Depan Motif Balok & Pembatas Samping ("Gratis Pagar Depan", Foto 4 & 5) ---
            const fenceWallGeos = [
                // Tembok pembatas samping halaman depan
                box(-3.0, -2.86, 0.0, 1.38, 0.95, 4.92),
                box(2.86, 3.0, 0.0, 1.48, 1.40, 4.92),
                // Tembok pagar depan sisi kanan (depan taman: x: 0.05 .. 3.0, z: 4.78 .. 4.94)
                box(0.05, 3.0, 0.0, 1.42, 4.78, 4.94),
                // Motif balok timbul berselang-seling di pagar depan (Foto 4 & 5)
                box(0.22, 1.15, 0.98, 1.30, 4.94, 4.99),
                box(1.30, 2.25, 0.98, 1.30, 4.94, 4.99),
                box(0.75, 1.75, 0.56, 0.88, 4.94, 4.99),
                box(1.90, 2.82, 0.56, 0.88, 4.94, 4.99),
                box(0.22, 1.15, 0.14, 0.46, 4.94, 4.99),
                box(1.30, 2.25, 0.14, 0.46, 4.94, 4.99),
                // Pilar kecil kiri gerbang
                box(-3.0, -2.78, 0.0, 1.50, 4.74, 4.98),
                box(-0.08, 0.12, 0.0, 1.50, 4.74, 4.98),
                // Bak taman beton depan (sisi kanan, di depan jendela ruang tamu)
                box(0.15, 2.84, 0.0, 0.30, 1.45, 4.75),
            ];

            // --- TAHAP 5B: Rangka Gerbang Besi Putih (Sisi Carport: x: -2.78 .. -0.08) ---
            const gateFrameGeos = [
                box(-2.78, -0.08, 1.28, 1.36, 4.82, 4.90), // Palang atas
                box(-2.78, -0.08, 0.82, 0.96, 4.81, 4.91), // Plat putih tengah khas Foto 4 & 5
                box(-2.78, -0.08, 0.08, 0.15, 4.82, 4.90), // Palang bawah
                box(-2.78, -2.70, 0.08, 1.36, 4.82, 4.90), // Tiang kiri
                box(-0.16, -0.08, 0.08, 1.36, 4.82, 4.90), // Tiang kanan
            ];

            // Panel wiremesh di dalam gerbang
            const gateMeshGeo = box(-2.70, -0.16, 0.15, 1.28, 4.85, 4.87);

            // --- TAHAP 5C: Carport Kerikil & Taman Rumput + Semak ---
            const carportGeo = box(-2.85, 0.08, 0.01, 0.07, 0.55, 4.80);
            const lawnGeo = box(0.24, 2.75, 0.28, 0.34, 1.55, 4.65);

            const shrub1 = new THREE.IcosahedronGeometry(0.36, 0).scale(1.15, 0.72, 1.0).translate(0.95, 0.52, 3.85);
            const shrub2 = new THREE.IcosahedronGeometry(0.28, 0).scale(1.2, 0.65, 1.1).translate(1.65, 0.48, 4.05);
            const shrub3 = new THREE.IcosahedronGeometry(0.34, 0).scale(1.0, 0.95, 1.0).translate(2.25, 0.58, 3.65);
            const shrubsGeo = mergeGeometries([shrub1, shrub2, shrub3]);

            return [
                { name: 'pondasi', from: 0.0, to: 8, color: PALETTE.concreteRaw, geo: mergeGeometries(foundationGeos) },
                { name: 'dinding', from: 1.4, to: 8, color: PALETTE.brickRaw, paint: true, geo: mergeGeometries(wallGeos) },
                { name: 'rangka_baja', from: 3.0, to: 4.5, color: PALETTE.steelTruss, geo: mergeGeometries(trussGeos) },
                { name: 'atap_hitam', from: 3.7, to: 8, color: '#FFFFFF', roofTex: true, drop: true, geo: mergeGeometries(roofDarkGeos) },
                { name: 'trim_putih', from: 5.0, to: 8, color: PALETTE.wallWhite, geo: mergeGeometries(trimWhiteGeos) },
                { name: 'kaca', from: 5.3, to: 8, color: PALETTE.glassTint, glass: true, geo: mergeGeometries(glassGeos) },
                { name: 'pagar_tembok', from: 6.2, to: 8, color: PALETTE.wallWhite, geo: mergeGeometries(fenceWallGeos) },
                { name: 'gerbang_rangka', from: 6.5, to: 8, color: PALETTE.wallWhite, geo: mergeGeometries(gateFrameGeos) },
                { name: 'gerbang_mesh', from: 6.6, to: 8, color: '#FFFFFF', wiremesh: true, geo: gateMeshGeo },
                { name: 'carport', from: 6.7, to: 8, color: '#FFFFFF', gravelTex: true, geo: carportGeo },
                { name: 'taman_rumput', from: 6.8, to: 8, color: PALETTE.grassGreen, geo: lawnGeo },
                { name: 'semak_taman', from: 7.0, to: 8, color: PALETTE.treeGreen2, uniform: true, pivot: [1.6, 0.34, 3.85], flat: true, geo: shrubsGeo },
            ];
        }

        // =========================================
        // 5. LINGKUNGAN KOMPLEK RUMAH NINGRAT
        //    - Boulevard Paving Block + Kanstin Hitam-Kuning
        //    - Jogging Track Paving Merah bergaris hijau
        //    - Tempat Sampah 3 Warna (Hijau-Kuning-Merah) tiap couple
        //    - Taman Fitness Outdoor (Foto 1: Plaza Merah + Alat Gym Merah-Kuning)
        //    - Gerbang Lengkung Klasik Rumah Ningrat (Foto 5)
        //    - Pepohonan & Lampu Jalan
        // =========================================
        function buildComplexEnvironment(scene, textures, envRefs) {
            const makeMat = (color, opts = {}) =>
                new THREE.MeshStandardMaterial({
                    color,
                    roughness: 0.86,
                    metalness: 0.02,
                    ...opts,
                });

            const addMesh = (geo, mat, castShadow = false, receiveShadow = true) => {
                const m = new THREE.Mesh(geo, mat);
                m.castShadow = castShadow;
                m.receiveShadow = receiveShadow;
                scene.add(m);
                return m;
            };

            // 1. Papan Maket Dasar & Tanah Lingkungan
            addMesh(box(-36, 36, -1.3, 0.0, -23, 23), makeMat('#DDE4EB'), false, true);
            addMesh(box(-36.6, 36.6, -2.1, -1.3, -23.6, 23.6), makeMat('#94A3B8'), false, true);

            // Area lahan hijau & kerikil sekeliling
            addMesh(
                mergeGeometries([
                    box(-35.2, 35.2, 0.0, 0.03, -22.2, -16.8),
                    box(-35.2, 35.2, 0.0, 0.03, 16.8, 22.2),
                    box(-35.2, -19.5, 0.0, 0.03, -16.8, 16.8),
                ]),
                makeMat('#7FA07A', { roughness: 0.94 }),
                false,
                true
            );

            // 2. Jalan Boulevard Paving Block Utama (z: -4.2 .. +4.2)
            const roadMat = makeMat('#FFFFFF', { map: textures.pavingTex, roughness: 0.9 });
            addMesh(box(-35.2, 19.6, 0.0, 0.06, -4.1, 4.1), roadMat, false, true);

            // 3. Jalur Jogging Track Merah Khas Rumah Ningrat (Foto 1, 4, 5)
            const redTrackMat = makeMat('#FFFFFF', { map: textures.redPavingTex, roughness: 0.88 });
            const edgeGreenMat = makeMat(PALETTE.joggingEdge, { roughness: 0.9 });
            addMesh(
                mergeGeometries([
                    box(-34.8, 19.6, 0.04, 0.11, -5.65, -4.45),
                    box(-34.8, 19.6, 0.04, 0.11, 4.45, 5.65),
                ]),
                redTrackMat,
                false,
                true
            );
            addMesh(
                mergeGeometries([
                    box(-34.8, 19.6, 0.04, 0.115, -5.82, -5.65),
                    box(-34.8, 19.6, 0.04, 0.115, -4.45, -4.28),
                    box(-34.8, 19.6, 0.04, 0.115, 4.28, 4.45),
                    box(-34.8, 19.6, 0.04, 0.115, 5.65, 5.82),
                ]),
                edgeGreenMat,
                false,
                true
            );

            // 4. Kanstin Hitam-Kuning sepanjang boulevard (Foto 1, 4, 5)
            const curbMat = makeMat('#FFFFFF', { map: textures.curbTex, roughness: 0.8 });
            addMesh(
                mergeGeometries([
                    box(-34.8, 19.6, 0.06, 0.18, -4.28, -4.10),
                    box(-34.8, 19.6, 0.06, 0.18, 4.10, 4.28),
                ]),
                curbMat,
                true,
                true
            );

            // 5. Tempat Sampah 3 Warna (Hijau - Kuning - Merah) di depan pagar couple (Foto 1, 4, 5)
            const binStandGeos = [];
            const binGreenGeos = [];
            const binYellowGeos = [];
            const binRedGeos = [];
            const binSpots = [
                [-12.0, -6.15], [0.0, -6.15], [12.0, -6.15],
                [-12.0, 6.15], [0.0, 6.15], [12.0, 6.15],
            ];
            binSpots.forEach(([bx, bz]) => {
                // Rangka besi hitam
                binStandGeos.push(
                    box(bx - 0.65, bx + 0.65, 0.12, 0.17, bz - 0.14, bz + 0.14),
                    box(bx - 0.62, bx - 0.56, 0.08, 0.62, bz - 0.03, bz + 0.03),
                    box(bx + 0.56, bx + 0.62, 0.08, 0.62, bz - 0.03, bz + 0.03)
                );
                const mkBin = (ox) => {
                    const body = new THREE.CylinderGeometry(0.15, 0.13, 0.48, 7).translate(bx + ox, 0.44, bz);
                    const dome = new THREE.SphereGeometry(0.15, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.55).translate(bx + ox, 0.68, bz);
                    return [body, dome];
                };
                binGreenGeos.push(...mkBin(-0.38));
                binYellowGeos.push(...mkBin(0.0));
                binRedGeos.push(...mkBin(0.38));
            });
            addMesh(mergeGeometries(binStandGeos), makeMat('#1E293B', { metalness: 0.3 }), true, true);
            addMesh(mergeGeometries(binGreenGeos), makeMat(PALETTE.binGreen, { roughness: 0.45 }), true, true);
            addMesh(mergeGeometries(binYellowGeos), makeMat(PALETTE.binYellow, { roughness: 0.45 }), true, true);
            addMesh(mergeGeometries(binRedGeos), makeMat(PALETTE.binRed, { roughness: 0.45 }), true, true);

            // 6. TAMAN FITNESS OUTDOOR TIMUR (Referensi Foto 1!)
            //    - Lahan kerikil + Plaza Paving Merah + 4 Bantalan Beton + 4 Alat Gym Merah-Kuning
            const gravelMat = makeMat('#FFFFFF', { map: textures.gravelTex, roughness: 0.95 });
            addMesh(box(19.6, 34.4, 0.0, 0.08, -16.4, 16.4), gravelMat, false, true);

            // Jogging track merah mengelilingi taman timur
            addMesh(
                mergeGeometries([
                    box(19.6, 33.8, 0.06, 0.12, -16.2, -15.0),
                    box(19.6, 33.8, 0.06, 0.12, 15.0, 16.2),
                    box(32.6, 33.8, 0.06, 0.12, -15.0, 15.0),
                ]),
                redTrackMat,
                false,
                true
            );

            // Plaza Paving Merah Tengah untuk Fitness Outdoor
            const plazaTex = textures.redPavingTex.clone();
            plazaTex.needsUpdate = true;
            plazaTex.repeat.set(5, 8);
            addMesh(box(21.4, 31.2, 0.08, 0.16, -9.5, 9.5), makeMat('#FFFFFF', { map: plazaTex, roughness: 0.88 }), false, true);
            // Bingkai beton putih keliling plaza
            addMesh(
                mergeGeometries([
                    box(21.2, 31.4, 0.08, 0.20, -9.7, -9.45),
                    box(21.2, 31.4, 0.08, 0.20, 9.45, 9.7),
                    box(21.2, 21.45, 0.08, 0.20, -9.45, 9.45),
                    box(31.15, 31.4, 0.08, 0.20, -9.45, 9.45),
                ]),
                makeMat('#E2E8F0'),
                false,
                true
            );

            // 4 Bantalan Beton Alat Fitness (seperti Foto 1)
            const padCoords = [
                [24.2, -5.0], // Multi-station Pull/Press Tower
                [28.4, -2.5], // Air Walker / Elliptical
                [24.2, 2.5],  // Twister / Pendulum
                [28.2, 5.2],  // Sepeda Statis
            ];
            const padGeos = padCoords.map(([px, pz]) => box(px - 1.35, px + 1.35, 0.16, 0.30, pz - 0.95, pz + 0.95));
            addMesh(mergeGeometries(padGeos), makeMat('#CBD5E1', { roughness: 0.85 }), true, true);

            // Alat Gym Merah & Kuning (khas Foto 1!)
            const gymRedGeos = [];
            const gymYellowGeos = [];

            // Alat 1: Pull-Down / Press Tower (24.2, -5.0)
            {
                const [gx, gz] = padCoords[0];
                gymRedGeos.push(
                    box(gx - 0.12, gx + 0.12, 0.30, 2.35, gz - 0.12, gz + 0.12),
                    box(gx - 0.85, gx + 0.85, 0.30, 0.38, gz - 0.25, gz + 0.25),
                    box(gx - 0.55, gx + 0.55, 0.95, 1.05, gz - 0.45, gz + 0.45)
                );
                gymYellowGeos.push(
                    box(gx - 1.05, gx + 1.05, 2.15, 2.28, gz - 0.08, gz + 0.08),
                    box(gx - 0.98, gx - 0.88, 1.55, 2.22, gz - 0.06, gz + 0.06),
                    box(gx + 0.88, gx + 0.98, 1.55, 2.22, gz - 0.06, gz + 0.06),
                    box(gx - 0.65, gx - 0.25, 0.98, 1.48, gz - 0.16, gz + 0.16),
                    box(gx + 0.25, gx + 0.65, 0.98, 1.48, gz - 0.16, gz + 0.16)
                );
            }
            // Alat 2: Air Walker / Elliptical (28.4, -2.5)
            {
                const [gx, gz] = padCoords[1];
                gymRedGeos.push(
                    box(gx - 0.85, gx + 0.85, 0.30, 0.40, gz - 0.30, gz + 0.30),
                    box(gx - 0.10, gx + 0.10, 0.38, 1.45, gz - 0.08, gz + 0.08),
                    box(gx + 0.45, gx + 0.55, 0.38, 1.55, gz - 0.28, gz - 0.18),
                    box(gx + 0.45, gx + 0.55, 0.38, 1.55, gz + 0.18, gz + 0.28)
                );
                gymYellowGeos.push(
                    box(gx - 0.65, gx + 0.45, 0.56, 0.66, gz - 0.24, gz - 0.10),
                    box(gx - 0.65, gx + 0.45, 0.56, 0.66, gz + 0.10, gz + 0.24),
                    box(gx - 0.10, gx + 0.50, 1.36, 1.44, gz - 0.32, gz + 0.32)
                );
            }
            // Alat 3: Twister / Stepper (24.2, 2.5)
            {
                const [gx, gz] = padCoords[2];
                gymRedGeos.push(
                    box(gx - 0.10, gx + 0.10, 0.30, 1.52, gz - 0.10, gz + 0.10),
                    box(gx - 0.55, gx + 0.55, 0.30, 0.38, gz - 0.55, gz + 0.55)
                );
                gymYellowGeos.push(
                    box(gx - 0.52, gx + 0.52, 1.38, 1.46, gz - 0.07, gz + 0.07),
                    new THREE.CylinderGeometry(0.28, 0.28, 0.08, 14).translate(gx - 0.35, 0.42, gz),
                    new THREE.CylinderGeometry(0.28, 0.28, 0.08, 14).translate(gx + 0.35, 0.42, gz)
                );
            }
            // Alat 4: Sepeda Statis Merah (28.2, 5.2)
            {
                const [gx, gz] = padCoords[3];
                gymRedGeos.push(
                    box(gx - 0.75, gx + 0.75, 0.30, 0.38, gz - 0.28, gz + 0.28),
                    box(gx - 0.48, gx - 0.36, 0.38, 1.15, gz - 0.06, gz + 0.06),
                    box(gx + 0.34, gx + 0.46, 0.38, 1.42, gz - 0.06, gz + 0.06),
                    box(gx - 0.42, gx + 0.42, 0.72, 0.84, gz - 0.06, gz + 0.06),
                    box(gx + 0.32, gx + 0.48, 1.36, 1.44, gz - 0.35, gz + 0.35),
                    new THREE.CylinderGeometry(0.24, 0.24, 0.12, 14).rotateX(Math.PI / 2).translate(gx + 0.02, 0.62, gz)
                );
                gymYellowGeos.push(
                    box(gx - 0.58, gx - 0.26, 1.14, 1.22, gz - 0.16, gz + 0.16)
                );
            }
            addMesh(mergeGeometries(gymRedGeos), makeMat(PALETTE.gymRed, { roughness: 0.38, metalness: 0.15 }), true, true);
            addMesh(mergeGeometries(gymYellowGeos), makeMat(PALETTE.gymYellow, { roughness: 0.38, metalness: 0.1 }), true, true);

            // 7. GERBANG LENGKUNG KLASIK RUMAH NINGRAT (Sisi Barat, Referensi Foto 5)
            const gateArchShape = new THREE.Shape();
            gateArchShape.moveTo(-6.2, 0);
            gateArchShape.lineTo(-6.2, 6.2);
            gateArchShape.lineTo(6.2, 6.2);
            gateArchShape.lineTo(6.2, 0);
            gateArchShape.lineTo(4.0, 0);
            gateArchShape.lineTo(4.0, 2.3);
            gateArchShape.absarc(0, 2.3, 4.0, 0, Math.PI, false);
            gateArchShape.lineTo(-4.0, 0);
            gateArchShape.closePath();

            const gateArchGeo = new THREE.ExtrudeGeometry(gateArchShape, {
                depth: 1.65,
                bevelEnabled: false,
                curveSegments: 14,
            });
            gateArchGeo.rotateY(Math.PI / 2);
            gateArchGeo.translate(-30.5, 0, 0);

            const gateCrownGeo = box(-30.85, -28.50, 6.15, 6.65, -6.55, 6.55);
            const gateWingGeos = [
                box(-30.2, -29.2, 0.0, 2.6, -12.8, -6.2),
                box(-30.2, -29.2, 0.0, 2.6, 6.2, 12.8),
            ];
            addMesh(gateArchGeo, makeMat('#9AA8B6', { roughness: 0.78 }), true, true);
            addMesh(mergeGeometries([gateCrownGeo, ...gateWingGeos]), makeMat('#E2E8F0', { roughness: 0.78 }), true, true);

            // Papan Branding Biru Rumah Ningrat di Sayap Gerbang (Foto 1)
            addMesh(
                mergeGeometries([
                    box(-29.18, -29.05, 0.45, 2.35, -12.3, -6.6),
                    box(-29.18, -29.05, 0.45, 2.35, 6.6, 12.3),
                    box(-28.82, -28.72, 5.25, 6.05, -3.6, 3.6),
                ]),
                makeMat(PALETTE.brandBlue, { roughness: 0.55, metalness: 0.08 }),
                true,
                true
            );

            // 8. Lampu Jalan Komplek
            const lampGeos = [];
            [-22, -13, -4, 5, 14].forEach((lx) => {
                lampGeos.push(
                    box(lx - 0.06, lx + 0.06, 0.1, 4.2, -5.95, -5.83),
                    box(lx - 0.06, lx + 0.06, 4.12, 4.20, -5.95, -5.05),
                    box(lx - 0.06, lx + 0.06, 0.1, 4.2, 5.83, 5.95),
                    box(lx - 0.06, lx + 0.06, 4.12, 4.20, 5.05, 5.95)
                );
            });
            addMesh(mergeGeometries(lampGeos), makeMat('#334155', { metalness: 0.3 }), true, true);

            // 9. Garis 12 Kavling (Memudar saat rumah mulai terbangun)
            const plotPts = [];
            const addGrid = (zMin, zMax) => {
                for (let i = 0; i <= 6; i++) {
                    const x = -18.0 + i * 6.0;
                    plotPts.push(x, 0.04, zMin, x, 0.04, zMax);
                }
                plotPts.push(-18.0, 0.04, zMin, 18.0, 0.04, zMin);
                plotPts.push(-18.0, 0.04, zMax, 18.0, 0.04, zMax);
            };
            addGrid(-16.2, -6.2);
            addGrid(6.2, 16.2);
            const plotLineGeo = new THREE.BufferGeometry();
            plotLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(plotPts, 3));
            scene.add(new THREE.LineSegments(plotLineGeo, new THREE.LineBasicMaterial({ color: '#64748B' })));

            const plotHighlightMat = new THREE.MeshBasicMaterial({
                color: PALETTE.brandBlue,
                transparent: true,
                opacity: 0.14,
                depthWrite: false,
            });
            envRefs.plotHighlightMat = plotHighlightMat;
            addMesh(
                mergeGeometries([
                    box(-18.0, 18.0, 0.02, 0.03, -16.2, -6.2),
                    box(-18.0, 18.0, 0.02, 0.03, 6.2, 16.2),
                ]),
                plotHighlightMat,
                false,
                false
            );

            // 10. Pepohonan Tropis Sekeliling Komplek (InstancedMesh)
            const treeSpots = [];
            for (let x = -32; x <= 32; x += 5.4) {
                treeSpots.push([x + Math.sin(x) * 0.8, -19.5 + Math.cos(x) * 0.7, 1.0 + (Math.sin(x * 1.4) + 1) * 0.25]);
                treeSpots.push([x + Math.cos(x) * 0.8, 19.5 + Math.sin(x) * 0.7, 1.0 + (Math.cos(x * 1.6) + 1) * 0.25]);
            }
            [-14, -9, 9, 14].forEach((z) => {
                treeSpots.push([-24.2 + Math.sin(z), z, 1.1]);
                treeSpots.push([-33.5, z + 0.5, 1.2]);
                treeSpots.push([34.5, z, 1.15]);
            });
            treeSpots.push([21.8, -13.2, 0.95], [30.2, -13.0, 1.05], [21.8, 13.2, 0.98], [30.2, 13.0, 1.08]);

            const trunkInst = new THREE.InstancedMesh(
                new THREE.CylinderGeometry(0.12, 0.20, 1.8, 6).translate(0, 0.9, 0),
                makeMat(PALETTE.treeTrunk),
                treeSpots.length
            );
            const crownInst = new THREE.InstancedMesh(
                new THREE.IcosahedronGeometry(1.35, 0),
                makeMat(PALETTE.treeGreen1, { flatShading: true }),
                treeSpots.length
            );
            const m4 = new THREE.Matrix4();
            const q = new THREE.Quaternion();
            const vPos = new THREE.Vector3();
            const vScale = new THREE.Vector3();
            const colTmp = new THREE.Color();

            treeSpots.forEach(([tx, tz, s], idx) => {
                vPos.set(tx, 0, tz);
                vScale.set(s, s, s);
                m4.compose(vPos, q.identity(), vScale);
                trunkInst.setMatrixAt(idx, m4);

                vPos.set(tx, 1.8 * s + 0.85 * s, tz);
                q.setFromEuler(new THREE.Euler(0, tx * 0.6 + tz * 0.4, 0));
                vScale.set(s * 1.05, s * 1.18, s * 1.05);
                m4.compose(vPos, q, vScale);
                crownInst.setMatrixAt(idx, m4);

                colTmp.set(idx % 2 === 0 ? PALETTE.treeGreen1 : PALETTE.treeGreen2);
                crownInst.setColorAt(idx, colTmp);
            });
            trunkInst.castShadow = crownInst.castShadow = true;
            trunkInst.receiveShadow = crownInst.receiveShadow = true;
            scene.add(trunkInst, crownInst);
        }

        // =========================================
        // 6. BOOTSTRAP 3D & ANIMASI SCROLL + FLYTHROUGH
        // =========================================


        const state = {
            targetProgress: 0,
            scrollProgress: 0,
            pointerTargetX: 0,
            pointerTargetY: 0,
            pointerX: 0,
            pointerY: 0,
            isVisible: false,
            needsRender: true,
        };

        // 12 Unit Rumah Ningrat (2 deret x 6 unit, pasangan kopel cermin kiri-kanan seperti Foto 4 & 5!)
        const COL_X = [-15.0, -9.0, -3.0, 3.0, 9.0, 15.0];
        const HOUSES = [];
        COL_X.forEach((x, col) => {
            HOUSES.push({
                x,
                z: -11.2,
                rotY: 0,
                mirrorX: col % 2 === 1 ? -1 : 1,
                delay: (col / 5) * 0.28,
            });
        });
        COL_X.forEach((x, col) => {
            HOUSES.push({
                x,
                z: 11.2,
                rotY: Math.PI,
                mirrorX: col % 2 === 1 ? -1 : 1,
                delay: (col / 5) * 0.28 + 0.05,
            });
        });
        const MAX_DELAY = 0.33;

        // Jalur Kamera Drone Sinematik Berbasis Catmull-Rom Spline (C1/C2 kontinu tanpa sudut patah)
        const camPosCurve = new THREE.CatmullRomCurve3(
            [
                new THREE.Vector3(-28, 36, 30),   // 0. Aerial pembuka dari barat daya melihat gerbang & kavling
                new THREE.Vector3(-23, 15, 13),   // 1. Menukik halus melewati gerbang lengkung masuk boulevard
                new THREE.Vector3(-10, 7.2, 4.8), // 2. Glide rendah menyusuri jalan paving & konstruksi deret unit
                new THREE.Vector3(6.5, 5.4, 4.2), // 3. Close-up sinematik fasad putih, kusen, pagar & tong sampah 3 warna
                new THREE.Vector3(24, 9.5, 9.5),  // 4. Mengayun lembut keluar ke arah plaza timur
                new THREE.Vector3(35, 14.5, 18),  // 5. Orbit menyorot Taman Fitness Outdoor & jogging track merah
                new THREE.Vector3(24, 24, 36),    // 6. Pull-back panorama 3/4 seluruh komplek siap huni
            ],
            false,
            'centripetal',
            0.5
        );

        const camTargetCurve = new THREE.CatmullRomCurve3(
            [
                new THREE.Vector3(-4, 0.8, 0),
                new THREE.Vector3(-2, 1.8, -2.5),
                new THREE.Vector3(4, 2.3, -6.0),
                new THREE.Vector3(-2.5, 2.0, -9.8),
                new THREE.Vector3(16, 1.6, -4.0),
                new THREE.Vector3(24.5, 1.1, 0.5),
                new THREE.Vector3(1.5, 1.8, 0),
            ],
            false,
            'centripetal',
            0.5
        );

        try {
            const width = viewport.clientWidth || window.innerWidth;
            const height = viewport.clientHeight || window.innerHeight;
            const isMobile = width < 768;

            const renderer = new THREE.WebGLRenderer({
                antialias: !isMobile,
                powerPreference: 'high-performance',
                stencil: false,
            });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.15 : 1.35));
            renderer.setSize(width, height);
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFShadowMap;
            renderer.shadowMap.autoUpdate = false;
            renderer.shadowMap.needsUpdate = true;
            renderer.outputColorSpace = THREE.SRGBColorSpace;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.04;
            viewport.appendChild(renderer.domElement);

            const scene = new THREE.Scene();
            scene.background = new THREE.Color(PALETTE.skyMorning);
            scene.fog = new THREE.Fog(PALETTE.skyMorning, 95, 240);

            const camera = new THREE.PerspectiveCamera(34, width / height, 0.6, 360);

            // Pencahayaan Studio Tropis
            const hemiLight = new THREE.HemisphereLight('#FFFFFF', '#B7C8D9', 1.25);
            scene.add(hemiLight);

            const sunLight = new THREE.DirectionalLight('#FFFDF7', 2.25);
            sunLight.position.set(-34, 52, 36);
            sunLight.castShadow = true;
            const shadowRes = isMobile ? 768 : 1024;
            sunLight.shadow.mapSize.set(shadowRes, shadowRes);
            Object.assign(sunLight.shadow.camera, {
                left: -42,
                right: 42,
                top: 34,
                bottom: -34,
                near: 12,
                far: 155,
            });
            sunLight.shadow.bias = -0.0005;
            sunLight.shadow.normalBias = 0.04;
            scene.add(sunLight);

            const fillLight = new THREE.DirectionalLight('#D6E7F8', 0.55);
            fillLight.position.set(36, 22, -28);
            scene.add(fillLight);

            const textures = createTextures();
            const envRefs = { plotHighlightMat: null };
            buildComplexEnvironment(scene, textures, envRefs);

            // Inisialisasi InstancedMesh 12 Unit Rumah Ningrat (FrontSide culling untuk beban GPU jauh lebih ringan)
            const parts = buildRumahNingratParts();
            const partMeshes = parts.map((pt) => {
                let mat;
                if (pt.glass) {
                    mat = new THREE.MeshStandardMaterial({
                        color: '#FFFFFF',
                        roughness: 0.12,
                        metalness: 0.25,
                        transparent: true,
                        opacity: 0.72,
                        side: THREE.DoubleSide,
                    });
                } else if (pt.wiremesh) {
                    mat = new THREE.MeshStandardMaterial({
                        color: '#FFFFFF',
                        map: textures.wiremeshTex,
                        transparent: true,
                        alphaTest: 0.25,
                        roughness: 0.6,
                        side: THREE.DoubleSide,
                    });
                } else if (pt.roofTex) {
                    mat = new THREE.MeshStandardMaterial({
                        color: '#FFFFFF',
                        map: textures.roofTex,
                        roughness: 0.72,
                        metalness: 0.08,
                        side: THREE.DoubleSide,
                    });
                } else if (pt.gravelTex) {
                    mat = new THREE.MeshStandardMaterial({
                        color: '#FFFFFF',
                        map: textures.gravelTex,
                        roughness: 0.95,
                        side: THREE.FrontSide,
                    });
                } else {
                    // Catatan: mirrorX=-1 pada unit kopel membalik winding order, sehingga DoubleSide hanya untuk mesh solid utama
                    mat = new THREE.MeshStandardMaterial({
                        color: '#FFFFFF',
                        roughness: pt.flat ? 0.9 : 0.82,
                        metalness: 0.02,
                        flatShading: !!pt.flat,
                        side: THREE.DoubleSide,
                    });
                }

                const mesh = new THREE.InstancedMesh(pt.geo, mat, HOUSES.length);
                mesh.castShadow = !pt.glass && !pt.gravelTex && !pt.wiremesh && pt.name !== 'taman_rumput' && pt.name !== 'semak_taman';
                mesh.receiveShadow = !pt.glass && !pt.wiremesh;
                mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
                const initCol = new THREE.Color('#FFFFFF');
                for (let i = 0; i < HOUSES.length; i++) {
                    mesh.setColorAt(i, initCol);
                }
                scene.add(mesh);
                return mesh;
            });

            // Scratch objects untuk zero GC per frame
            const M_FINAL = new THREE.Matrix4();
            const M_ROT = new THREE.Matrix4();
            const M_MIRROR = new THREE.Matrix4();
            const M_PART = new THREE.Matrix4();
            const M_SCALE = new THREE.Matrix4();
            const M_PIVOT = new THREE.Matrix4();
            const C_BASE = new THREE.Color();
            const C_OUT = new THREE.Color();
            const C_WHITE = new THREE.Color(PALETTE.wallWhite);
            const C_ACCENT = new THREE.Color(PALETTE.brandBlue);

            const V_BASE_POS = new THREE.Vector3();
            const V_BASE_TARGET = new THREE.Vector3();
            const V_CURRENT_POS = new THREE.Vector3();
            const V_CURRENT_TARGET = new THREE.Vector3();
            const V_FINAL_POS = new THREE.Vector3();
            const V_FORWARD = new THREE.Vector3();
            const V_RIGHT = new THREE.Vector3();
            const V_WORLD_UP = new THREE.Vector3(0, 1, 0);

            let lastBuildP = -1;
            function updateConstruction(p, force = false) {
                const buildP = clamp01((p - 0.02) / 0.86);
                if (!force && Math.abs(buildP - lastBuildP) < 1e-4) return;
                lastBuildP = buildP;

                if (envRefs.plotHighlightMat) {
                    envRefs.plotHighlightMat.opacity = 0.14 * (1 - clamp01((buildP - 0.05) / 0.25));
                }

                HOUSES.forEach((house, houseIdx) => {
                    const localP = clamp01((buildP - house.delay) / (1 - MAX_DELAY));
                    const h = localP * 8;

                    parts.forEach((pt, partIdx) => {
                        const mesh = partMeshes[partIdx];
                        let s =
                            pt.from === 0
                                ? smooth(clamp01(h * 1.5))
                                : smooth(clamp01((h - pt.from) / 0.9));

                        if (pt.to < 8) {
                            s *= 1 - smooth(clamp01((h - pt.to) * 2.2));
                        }

                        const [px, py, pz] = pt.pivot || [0, 0, 0];
                        let liftY = 0;
                        let sx = 1;
                        let sy = 1;
                        let sz = 1;

                        if (pt.drop) {
                            liftY = (1 - s) * 4.2;
                            if (s <= 0.001) sx = sy = sz = 0.0001;
                        } else if (pt.uniform) {
                            sx = sy = sz = Math.max(s, 0.0001);
                        } else {
                            sy = Math.max(s, 0.0001);
                            if (s <= 0.001) sx = sz = 0.0001;
                        }

                        M_FINAL.makeTranslation(house.x, 0, house.z);
                        M_FINAL.multiply(M_ROT.makeRotationY(house.rotY));
                        if (house.mirrorX < 0) {
                            M_FINAL.multiply(M_MIRROR.makeScale(-1, 1, 1));
                        }
                        M_FINAL.multiply(M_PART.makeTranslation(px, liftY + py, pz));
                        M_FINAL.multiply(M_SCALE.makeScale(sx, sy, sz));
                        M_FINAL.multiply(M_PIVOT.makeTranslation(-px, -py, -pz));
                        mesh.setMatrixAt(houseIdx, M_FINAL);

                        C_BASE.set(pt.color);
                        if (pt.paint) {
                            const paintMix = smooth(clamp01((h - 4.8) / 1.1));
                            C_BASE.lerp(C_WHITE, paintMix);
                        }

                        const isBuilding = !pt.glass && !pt.roofTex && !pt.wiremesh && !pt.gravelTex && s > 0.03 && s < 0.97 && h < pt.from + 1.1;
                        const glow = isBuilding ? Math.sin(Math.PI * s) * 0.25 : 0;
                        C_OUT.copy(C_BASE).lerp(C_ACCENT, glow);
                        mesh.setColorAt(houseIdx, C_OUT);
                    });
                });

                for (const mesh of partMeshes) {
                    mesh.instanceMatrix.needsUpdate = true;
                    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
                }
                renderer.shadowMap.needsUpdate = true;
                state.needsRender = true;
            }

            function evaluateCameraTrack(p, outPos, outTarget) {
                const u = clamp01(p);
                camPosCurve.getPointAt(u, outPos);
                camTargetCurve.getPointAt(u, outTarget);

                const aspect = (window.innerWidth || 1) / (window.innerHeight || 1);
                if (aspect < 0.85) {
                    outPos.sub(outTarget).multiplyScalar(1.28).add(outTarget);
                }
            }

            // Mouse Parallax Halus
            let rafId = 0;
            let lastTime = performance.now();

            const wakeRender = () => {
                if (!state.isVisible || rafId) return;
                lastTime = performance.now();
                rafId = requestAnimationFrame(animate);
            };

            if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
                window.addEventListener('pointermove', (e) => {
                    if (!state.isVisible) return;
                    const w = window.innerWidth || 1;
                    const h = window.innerHeight || 1;
                    state.pointerTargetX = (e.clientX / w) * 2 - 1;
                    state.pointerTargetY = -((e.clientY / h) * 2 - 1);
                    wakeRender();
                }, { passive: true });

                document.documentElement.addEventListener('pointerleave', () => {
                    state.pointerTargetX = 0;
                    state.pointerTargetY = 0;
                    wakeRender();
                });
            }

            // Scroll listener ringan tanpa double-smoothing konflik
            const syncScrollTarget = () => {
                if (!state.isVisible) return;
                const rect = scrollTrack.getBoundingClientRect();
                const maxTravel = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
                state.targetProgress = clamp01(-rect.top / maxTravel);
                wakeRender();
            };
            window.addEventListener('scroll', syncScrollTarget, { passive: true });
            syncScrollTarget();

            // Pause loop otomatis saat tab tidak aktif
            document.addEventListener('visibilitychange', () => {
                if (!document.hidden && state.needsRender) {
                    wakeRender();
                }
            });

            const trackObserver = new IntersectionObserver(
                (entries) => {
                    const wasVisible = state.isVisible;
                    state.isVisible = Boolean(entries[0]?.isIntersecting);
                    if (state.isVisible && !wasVisible) {
                        syncScrollTarget();
                        state.needsRender = true;
                        wakeRender();
                    }
                },
                { rootMargin: '120px 0px' }
            );
            trackObserver.observe(scrollTrack);

            // Render Frame Pertama
            evaluateCameraTrack(state.scrollProgress, V_CURRENT_POS, V_CURRENT_TARGET);
            camera.position.copy(V_CURRENT_POS);
            camera.lookAt(V_CURRENT_TARGET);
            updateConstruction(state.scrollProgress, true);
            renderer.render(scene, camera);
            state.needsRender = false;

            // Main Loop (Single-stage Exponential Damping + Idle-Aware)
            function animate(now) {
                if (document.hidden || !state.isVisible) {
                    rafId = 0;
                    return;
                }

                const dt = Math.min((now - lastTime) / 1000, 0.05);
                lastTime = now;

                const progDiff = state.targetProgress - state.scrollProgress;
                if (Math.abs(progDiff) > 0.00015) {
                    const progLerp = 1 - Math.exp(-7.5 * dt);
                    state.scrollProgress += progDiff * progLerp;
                    updateConstruction(state.scrollProgress);
                } else if (state.scrollProgress !== state.targetProgress) {
                    state.scrollProgress = state.targetProgress;
                    updateConstruction(state.scrollProgress);
                }

                evaluateCameraTrack(state.scrollProgress, V_BASE_POS, V_BASE_TARGET);

                const posDistSq = V_CURRENT_POS.distanceToSquared(V_BASE_POS);
                const targetDistSq = V_CURRENT_TARGET.distanceToSquared(V_BASE_TARGET);
                const ptrDelta =
                    Math.abs(state.pointerTargetX - state.pointerX) +
                    Math.abs(state.pointerTargetY - state.pointerY);
                const progPending = Math.abs(state.targetProgress - state.scrollProgress) > 0.00015;

                const isMoving =
                    progPending ||
                    posDistSq > 1e-5 ||
                    targetDistSq > 1e-5 ||
                    ptrDelta > 0.0005;

                if (!isMoving && !state.needsRender) {
                    V_CURRENT_POS.copy(V_BASE_POS);
                    V_CURRENT_TARGET.copy(V_BASE_TARGET);
                    state.pointerX = state.pointerTargetX;
                    state.pointerY = state.pointerTargetY;
                    rafId = 0;
                    return;
                }

                // Frame-rate independent exponential damping untuk gerakan kamera ultra-halus
                const camDamp = 1 - Math.exp(-8.5 * dt);
                V_CURRENT_POS.lerp(V_BASE_POS, camDamp);
                V_CURRENT_TARGET.lerp(V_BASE_TARGET, camDamp);

                const mouseDamp = 1 - Math.exp(-4.5 * dt);
                state.pointerX += (state.pointerTargetX - state.pointerX) * mouseDamp;
                state.pointerY += (state.pointerTargetY - state.pointerY) * mouseDamp;

                V_FORWARD.subVectors(V_CURRENT_TARGET, V_CURRENT_POS).normalize();
                V_RIGHT.crossVectors(V_FORWARD, V_WORLD_UP).normalize();

                const parallaxScale = 1.35;
                V_FINAL_POS.copy(V_CURRENT_POS)
                    .addScaledVector(V_RIGHT, state.pointerX * parallaxScale)
                    .addScaledVector(V_WORLD_UP, state.pointerY * (parallaxScale * 0.4));

                camera.position.copy(V_FINAL_POS);
                camera.lookAt(V_CURRENT_TARGET);
                renderer.render(scene, camera);
                state.needsRender = false;

                rafId = requestAnimationFrame(animate);
            }

            let resizeTimer = 0;
            window.addEventListener('resize', () => {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(() => {
                    const w = viewport.clientWidth || window.innerWidth;
                    const h = viewport.clientHeight || window.innerHeight;
                    const mobileNow = w < 768;
                    camera.aspect = w / h;
                    camera.updateProjectionMatrix();
                    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileNow ? 1.15 : 1.35));
                    renderer.setSize(w, h);
                    state.needsRender = true;
                    wakeRender();
                    if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
                }, 100);
            });
        } catch (err) {
            console.error('Gagal menginisialisasi Maket 3D:', err);
            const fb = document.getElementById('webglFallback');
            const msg = document.getElementById('fallbackMsg');
            if (msg) msg.textContent = `Terjadi kendala saat membuat konteks WebGL: ${err.message}`;
            if (fb) fb.classList.add('visible');
        }
}
