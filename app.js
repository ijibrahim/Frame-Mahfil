(() => {
    const MAKER_INFO = Object.freeze({
        name: 'Muhammad Ibrahim Bin Karim',
        profileUrl: 'https://web.facebook.com/MuhammadIbrahimBinKarim/',
        messageUrl: 'https://m.me/MuhammadIbrahimBinKarim/',
        websiteUrl: 'https://ibrahim-frame-sonapur.netlify.app'
    });

    const EVENT_INFO = Object.freeze({
        dayBadge: '১৩',
        dateLines: ['১৩ জানুয়ারী, রোজ বুধবার ·', 'বিকাল ৩ ঘটিকা'],
        locationLines: ['জগন্নাথ সোনাপুর', 'কেন্দ্রীয় ঈদগাহ ময়দান', 'শুভপুর, ছাগলনাইয়া, ফেনী']
    });

    const FONT_STACK = '"Noto Serif Bengali", "Hind Siliguri", "SutonnyMJ", sans-serif';
    const POSTER_CIRCLE = Object.freeze({ x: 540, y: 465, r: 325 });
    const W = 1080, H = 1080;

    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    const photoInput = document.getElementById('photo');
    const zoom = document.getElementById('zoom');
    const primary = document.getElementById('primary');
    const accent = document.getElementById('accent');
    const titleInput = document.getElementById('titleText');
    const eventInput = document.getElementById('eventText');
    const statusMsg = document.getElementById('statusMsg');

    const extraDesigns = [
        { id: 'stream-crowd', name: 'মুসুল্লি স্রোত', shape: 'poster', p: '#0f766e', a: '#d9ad45', dark: '#042f2e' },
        { id: 'sunrise-path', name: 'ভোরের পথ', shape: 'poster', p: '#15803d', a: '#ea580c', dark: '#052e16' },
        { id: 'tri-ribbon', name: 'উৎসব রিবন', shape: 'poster', p: '#166534', a: '#b91c1c', dark: '#14532d' },
        { id: 'heritage-arch', name: 'ঐতিহ্য খিলান', shape: 'poster', p: '#065f46', a: '#eab308', dark: '#022c22' },
        { id: 'royal-gold', name: 'সবুজ-সোনালি', shape: 'poster', p: '#064e3b', a: '#ca8a04', dark: '#03281e' },
        { id: 'classic-poster', name: 'ক্লাসিক পোস্টার', shape: 'poster', p: '#15803d', a: '#c8102e', dark: '#052e16' }
    ];

    const islamicDesigns = [
        { id: 'minar-dome', name: 'মিনার ও গম্বুজ', shape: 'dome', p: '#0b563d', a: '#d9ad45', dark: '#073b2b' },
        { id: 'mihrab-arch', name: 'মেহরাব খিলান', shape: 'mihrab', p: '#0f4c3a', a: '#e5c158', dark: '#06291f' },
        { id: 'twin-minar', name: 'যুগল মিনার', shape: 'circle', p: '#114232', a: '#d4af37', dark: '#08241b' },
        { id: 'mimbar-steps', name: 'মিম্বর ধাপ', shape: 'round', p: '#1b4332', a: '#e9c46a', dark: '#0d241b' },
        { id: 'star-minar', name: 'তারকা মিনার', shape: 'circle', p: '#0b3b2e', a: '#f0c969', dark: '#052119' },
        { id: 'poster-banner', name: 'পোস্টার', shape: 'poster', p: '#15803d', a: '#c8102e', dark: '#052e16' },
        ...extraDesigns
    ];

    const POSTER_IDS = new Set(['poster-banner', ...extraDesigns.map(d => d.id)]);

    let selected = 0, img = null, imgX = 540, imgY = 465, scale = 1, baseScale = 1, drag = false, lastX = 0, lastY = 0;

    const isPoster = () => Boolean(islamicDesigns[selected] && POSTER_IDS.has(islamicDesigns[selected].id));
    const getCenter = () => (isPoster() ? { x: POSTER_CIRCLE.x, y: POSTER_CIRCLE.y } : { x: 540, y: 515 });
    const current = () => ({ ...(islamicDesigns[selected] || islamicDesigns[0]), p: primary.value, a: accent.value });
    const setStatus = (t) => { statusMsg.textContent = t; };

    function textFit(text, maxWidth, startSize, weight) {
        let size = startSize;
        do {
            ctx.font = `${weight} ${size}px ${FONT_STACK}`;
            if (ctx.measureText(text).width <= maxWidth) break;
            size -= 2;
        } while (size > 16);
        return size;
    }

    // ক্যালেন্ডার আইকন
    function drawCalendarIcon(x, y, size, color = '#fde047') {
        ctx.save();
        ctx.translate(x, y);
        const s = size / 24;
        ctx.scale(s, s);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-10, -8, 20, 18, 3);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-10, -2); ctx.lineTo(10, -2);
        ctx.moveTo(-5, -11); ctx.lineTo(-5, -5);
        ctx.moveTo(5, -11); ctx.lineTo(5, -5);
        ctx.stroke();
        ctx.restore();
    }

    // লোকেশন পিন আইকন
    function drawLocationIcon(x, y, size, color = '#fde047') {
        ctx.save();
        ctx.translate(x, y);
        const s = size / 24;
        ctx.scale(s, s);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, 11);
        ctx.bezierCurveTo(-10, 2, -10, -10, 0, -10);
        ctx.bezierCurveTo(10, -10, 10, 2, 0, 11);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#073b2b';
        ctx.beginPath();
        ctx.arc(0, -2.5, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // বৃত্তাকার «১৩» ব্যাজ
    function drawDayCircleBadge(x, y, r, bgColor, borderColor, textColor) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = bgColor;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = borderColor;
        ctx.stroke();
        ctx.fillStyle = textColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `700 ${Math.round(r * 1.1)}px ${FONT_STACK}`;
        ctx.fillText(EVENT_INFO.dayBadge, x, y + 1);
        ctx.restore();
    }

    // কুরআনের লোগো
    function drawQuranLogo(x, y, size, color = '#fde047', coverColor = '#0b563d') {
        ctx.save();
        ctx.translate(x, y);
        const s = size / 64;
        ctx.scale(s, s);
        ctx.fillStyle = coverColor; ctx.strokeStyle = color; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-30, -14, 60, 34, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fffdf5';
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.quadraticCurveTo(-16, -24, -26, -16); ctx.lineTo(-26, 12);
        ctx.quadraticCurveTo(-14, 6, 0, 14); ctx.quadraticCurveTo(14, 6, 26, 12);
        ctx.lineTo(26, -16); ctx.quadraticCurveTo(16, -24, 0, -18);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
    }

    function drawMinaret(x, baseY, height, width, color, accentColor) {
        ctx.save();
        ctx.fillStyle = color; ctx.strokeStyle = accentColor; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.rect(x - width / 2, baseY - height, width, height); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, baseY - height - 10, width * 0.65, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
    }

    function drawMimbarMotif(centerX, bottomY, color, accentColor) {
        ctx.save();
        ctx.strokeStyle = accentColor; ctx.fillStyle = color; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(centerX - 75, bottomY);
        for (let i = 0; i < 4; i++) {
            const sx = centerX - 75 + i * 28, sy = bottomY - i * 16;
            ctx.lineTo(sx, sy - 16); ctx.lineTo(sx + 28, sy - 16);
        }
        ctx.lineTo(centerX + 75, bottomY); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
    }

    function pathIslamicShape(shape, inset = 0) {
        ctx.beginPath();
        if (shape === 'dome') {
            ctx.moveTo(175 + inset, 845 - inset); ctx.lineTo(175 + inset, 510);
            ctx.quadraticCurveTo(175 + inset, 260 + inset, 540, 195 + inset);
            ctx.quadraticCurveTo(905 - inset, 260 + inset, 905 - inset, 510);
            ctx.lineTo(905 - inset, 845 - inset); ctx.closePath();
        } else if (shape === 'mihrab') {
            ctx.moveTo(185 + inset, 845 - inset); ctx.lineTo(185 + inset, 495);
            ctx.bezierCurveTo(185 + inset, 310 + inset, 435, 250 + inset, 540, 180 + inset);
            ctx.bezierCurveTo(645, 250 + inset, 895 - inset, 310 + inset, 895 - inset, 495);
            ctx.lineTo(895 - inset, 845 - inset); ctx.closePath();
        } else if (shape === 'round') {
            ctx.roundRect(150 + inset, 190 + inset, 780 - 2 * inset, 655 - 2 * inset, 70);
        } else if (shape === 'poster') {
            ctx.arc(POSTER_CIRCLE.x, POSTER_CIRCLE.y, POSTER_CIRCLE.r - inset, 0, Math.PI * 2);
        } else {
            ctx.arc(540, 515, 345 - inset, 0, Math.PI * 2);
        }
    }

    function drawMusolliStream(yBase, tintColor = '#0f291e', accentGlow = '#fde68a') {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(40, yBase - 82, W - 80, 118, 22);
        ctx.clip();

        // blur filter ছাড়াই radial gradient + soft alpha দিয়ে হালকা ও দ্রুত ব্লার ইফেক্ট
        for (let i = 0; i < 24; i++) {
            const x = 55 + (i / 23) * (W - 110);
            const depth = 0.72 + ((i * 7) % 5) * 0.08;
            const y = yBase - (i % 3) * 9;
            const color = i % 5 === 0 ? accentGlow : tintColor;

            // সফট আভা (fake blur — জিরো ল্যাগ)
            ctx.globalAlpha = 0.14;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y - 30 * depth, 18 * depth, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = 0.24;
            ctx.beginPath();
            ctx.arc(x, y - 34 * depth, 10 * depth, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.roundRect(x - 14 * depth, y - 22 * depth, 28 * depth, 44 * depth, 10);
            ctx.fill();
        }
        ctx.restore();
    }

    // সব ফ্রেমের জন্য নিচে-নিচে তারিখ/সময় ও ঠিকানা (আইকন + ১৩ সার্কেল ব্যাজ)
    function drawEventMetaBlocks(d) {
        ctx.save();
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';

        // বাম বক্স: ১৩ সার্কেল + ক্যালেন্ডার আইকন + তারিখ ও সময়
        ctx.fillStyle = d.dark;
        ctx.beginPath(); ctx.roundRect(36, 24, 468, 116, 18); ctx.fill();
        drawDayCircleBadge(84, 82, 30, d.a, '#ffffff', d.dark);
        drawCalendarIcon(136, 60, 22, '#fde047');
        ctx.fillStyle = '#fde047';
        ctx.font = `700 ${textFit(EVENT_INFO.dateLines[0], 330, 22, 700)}px ${FONT_STACK}`;
        ctx.fillText(EVENT_INFO.dateLines[0], 156, 61, 330);
        ctx.fillStyle = '#ffffff';
        ctx.font = `600 ${textFit(EVENT_INFO.dateLines[1], 350, 22, 600)}px ${FONT_STACK}`;
        ctx.fillText(EVENT_INFO.dateLines[1], 132, 104, 350);

        // মাঝখানে কুরআনের লোগো
        drawQuranLogo(540, 82, 54, '#fde047', d.p);

        // ডান বক্স: লোকেশন আইকন + ঠিকানা (নিচে নিচে)
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.roundRect(576, 24, 468, 116, 18); ctx.fill();
        ctx.strokeStyle = d.a; ctx.lineWidth = 3; ctx.stroke();
        drawLocationIcon(604, 52, 22, d.a);
        ctx.fillStyle = d.dark;
        ctx.font = `700 ${textFit(EVENT_INFO.locationLines[0], 405, 22, 700)}px ${FONT_STACK}`;
        ctx.fillText(EVENT_INFO.locationLines[0], 624, 52, 405);
        ctx.font = `600 ${textFit(EVENT_INFO.locationLines[1], 425, 20, 600)}px ${FONT_STACK}`;
        ctx.fillText(EVENT_INFO.locationLines[1], 594, 84, 425);
        ctx.fillStyle = d.p;
        ctx.font = `600 ${textFit(EVENT_INFO.locationLines[2], 425, 19, 600)}px ${FONT_STACK}`;
        ctx.fillText(EVENT_INFO.locationLines[2], 594, 114, 425);

        ctx.restore();
    }

    function drawPosterFrame(designId, titleText, eventText) {
        const d = current();
        ctx.save();

        if (designId === 'classic-poster' || designId === 'poster-banner') {
            const g = ctx.createLinearGradient(0, 0, W, H);
            g.addColorStop(0, '#fffdf5'); g.addColorStop(0.68, '#f6f3d8'); g.addColorStop(1, '#e7f1d4');
            ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#b91c1c';
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(540, 0); ctx.lineTo(250, 270); ctx.lineTo(0, 390); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(660, 0); ctx.lineTo(W, 250); ctx.closePath(); ctx.fill();
        } else if (designId === 'stream-crowd') {
            const g = ctx.createLinearGradient(0, 0, 0, H);
            g.addColorStop(0, '#ecfdf5'); g.addColorStop(1, '#064e3b');
            ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        } else if (designId === 'sunrise-path') {
            const g = ctx.createLinearGradient(0, 0, W, H);
            g.addColorStop(0, '#fff7ed'); g.addColorStop(1, '#14532d');
            ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        } else if (designId === 'tri-ribbon') {
            ctx.fillStyle = '#fefce8'; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#b91c1c'; ctx.fillRect(0, 0, W, 165);
        } else if (designId === 'heritage-arch') {
            ctx.fillStyle = '#f0fdf4'; ctx.fillRect(0, 0, W, H);
            ctx.strokeStyle = d.a; ctx.lineWidth = 14; ctx.strokeRect(20, 20, W - 40, H - 40);
        } else {
            const g = ctx.createRadialGradient(540, 465, 100, 540, 540, 760);
            g.addColorStop(0, '#fef9c3'); g.addColorStop(1, '#052e16');
            ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        }

        ctx.beginPath(); ctx.arc(POSTER_CIRCLE.x, POSTER_CIRCLE.y, POSTER_CIRCLE.r + 12, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff'; ctx.fill();

        if (img) {
            ctx.save();
            ctx.beginPath(); ctx.arc(POSTER_CIRCLE.x, POSTER_CIRCLE.y, POSTER_CIRCLE.r, 0, Math.PI * 2); ctx.clip();
            ctx.translate(imgX, imgY); ctx.scale(scale, scale);
            ctx.drawImage(img, -img.width / 2, -img.height / 2);
            ctx.restore();
        }

        ctx.beginPath(); ctx.arc(POSTER_CIRCLE.x, POSTER_CIRCLE.y, POSTER_CIRCLE.r + 12, 0, Math.PI * 2);
        ctx.lineWidth = 24; ctx.strokeStyle = d.p; ctx.stroke();

        ctx.beginPath(); ctx.arc(POSTER_CIRCLE.x + 8, POSTER_CIRCLE.y + 8, POSTER_CIRCLE.r + 30, -0.8, 1.35);
        ctx.lineWidth = 10; ctx.strokeStyle = designId === 'classic-poster' ? '#84cc16' : d.a; ctx.stroke();

        drawMusolliStream(838, d.dark, '#fde68a');
        drawEventMetaBlocks(d);

        ctx.fillStyle = d.dark; ctx.strokeStyle = d.a; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.roundRect(45, 850, 990, 188, 24); ctx.fill(); ctx.stroke();
        drawQuranLogo(115, 944, 66, '#fde047', d.p);

        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        ctx.font = `700 ${textFit(titleText, 780, 38, 700)}px ${FONT_STACK}`;
        ctx.fillText(titleText, 575, 912, 780);
        ctx.fillStyle = '#fde047';
        ctx.font = `700 ${textFit(eventText, 790, 46, 700)}px ${FONT_STACK}`;
        ctx.fillText(eventText, 575, 978, 790);
        ctx.restore();
    }

    function drawImageArea() {
        if (!img) return;
        const d = current();
        ctx.save(); pathIslamicShape(d.shape, 0); ctx.clip();
        ctx.translate(imgX, imgY); ctx.scale(scale, scale);
        ctx.drawImage(img, -img.width / 2, -img.height / 2); ctx.restore();
    }

    function drawIslamicFrame() {
        const d = current();
        const titleText = titleInput.value.trim() || 'জগন্নাথ সোনাপুর যুব সমাজের উদ্যোগে';
        const eventText = eventInput.value.trim() || '৬ষ্ঠ তম তাফসীরুল কুরআন মাহফিল ২০২৭';

        ctx.save();
        ctx.lineWidth = 18; ctx.strokeStyle = d.a; ctx.strokeRect(24, 24, 1032, 1032);
        pathIslamicShape(d.shape, 0); ctx.lineWidth = 12; ctx.strokeStyle = d.p; ctx.stroke();

        if (d.id === 'minar-dome') {
            drawMinaret(125, 855, 430, 34, d.dark, d.a);
            drawMinaret(955, 855, 430, 34, d.dark, d.a);
        } else if (d.id === 'twin-minar') {
            drawMinaret(145, 855, 310, 26, d.p, d.a);
            drawMinaret(935, 855, 310, 26, d.p, d.a);
        } else if (d.id === 'mimbar-steps') {
            drawMimbarMotif(540, 855, d.dark, d.a);
        }

        drawEventMetaBlocks(d);

        ctx.fillStyle = d.dark; ctx.strokeStyle = d.a; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.roundRect(80, 855, 920, 156, 30); ctx.fill(); ctx.stroke();
        drawQuranLogo(145, 933, 60, '#fde047', d.p);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        ctx.font = `700 ${textFit(titleText, 760, 34, 700)}px ${FONT_STACK}`;
        ctx.fillText(titleText, 575, 906, 760);
        ctx.fillStyle = '#fde047';
        ctx.font = `700 ${textFit(eventText, 760, 44, 700)}px ${FONT_STACK}`;
        ctx.fillText(eventText, 575, 962, 760);
        ctx.restore();
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);
        const d = current();
        const titleText = titleInput.value.trim() || 'জগন্নাথ সোনাপুর যুব সমাজের উদ্যোগে';
        const eventText = eventInput.value.trim() || '৬ষ্ঠ তম তাফসীরুল কুরআন মাহফিল ২০২৭';
        if (POSTER_IDS.has(d.id)) { drawPosterFrame(d.id, titleText, eventText); return; }
        drawImageArea();
        drawIslamicFrame();
    }

    function fitImage() {
        if (!img) return;
        const d = current(), c = getCenter();
        const boxW = (d.shape === 'circle' || d.shape === 'poster') ? POSTER_CIRCLE.r * 2 : 730;
        const boxH = (d.shape === 'circle' || d.shape === 'poster') ? POSTER_CIRCLE.r * 2 : 655;
        baseScale = Math.max(boxW / img.width, boxH / img.height);
        scale = baseScale; zoom.value = 1; imgX = c.x; imgY = c.y;
        document.getElementById('zoomVal').textContent = '1.00×';
        draw();
    }

    async function loadFile(file) {
        if (!file) return;
        const isImage = file.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name);
        if (!isImage) {
            setStatus('দয়া করে JPG, PNG বা WebP ছবি নির্বাচন করুন।');
            return;
        }

        setStatus('ছবি প্রসেস হচ্ছে...');
        const url = URL.createObjectURL(file);

        try {
            let source = null;
            let width = 0;
            let height = 0;

            if (typeof createImageBitmap === 'function') {
                const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
                source = bitmap;
                width = bitmap.width;
                height = bitmap.height;
            } else {
                const im = await new Promise((resolve, reject) => {
                    const el = new Image();
                    el.onload = () => resolve(el);
                    el.onerror = reject;
                    el.src = url;
                });
                source = im;
                width = im.naturalWidth || im.width;
                height = im.naturalHeight || im.height;
            }

            const MAX_DIM = 1600;
            const ratio = Math.min(1, MAX_DIM / Math.max(width, height));

            if (ratio < 1) {
                const off = document.createElement('canvas');
                off.width = Math.max(1, Math.round(width * ratio));
                off.height = Math.max(1, Math.round(height * ratio));
                const octx = off.getContext('2d');
                octx.imageSmoothingEnabled = true;
                octx.imageSmoothingQuality = 'high';
                octx.drawImage(source, 0, 0, off.width, off.height);

                if (typeof source.close === 'function') source.close();

                const blob = await new Promise((resolve) => off.toBlob(resolve, 'image/jpeg', 0.88));
                if (!blob) throw new Error('blob_failed');

                const resizedUrl = URL.createObjectURL(blob);
                const resizedImg = await new Promise((resolve, reject) => {
                    const el = new Image();
                    el.onload = () => resolve(el);
                    el.onerror = reject;
                    el.src = resizedUrl;
                });
                URL.revokeObjectURL(resizedUrl);
                img = resizedImg;
            } else {
                if (source instanceof HTMLImageElement) {
                    img = source;
                } else {
                    const off = document.createElement('canvas');
                    off.width = width;
                    off.height = height;
                    off.getContext('2d').drawImage(source, 0, 0);
                    source.close();
                    const el = new Image();
                    el.src = off.toDataURL('image/png');
                    await new Promise((resolve, reject) => { el.onload = resolve; el.onerror = reject; });
                    img = el;
                }
            }

            fitImage();
            setStatus('ছবি যুক্ত হয়েছে।');
        } catch (err) {
            console.error(err);
            setStatus('2000px+ ছবিটি ব্রাউজার ডিকোড করতে পারেনি—JPG/PNG-এ কনভার্ট করে চেষ্টা করুন।');
        } finally {
            URL.revokeObjectURL(url);
        }
    }

    photoInput.addEventListener('change', e => loadFile(e.target.files[0]));
    document.getElementById('stage').addEventListener('dragover', e => e.preventDefault());
    document.getElementById('stage').addEventListener('drop', e => { e.preventDefault(); loadFile(e.dataTransfer.files[0]); });

    document.querySelectorAll('.frame-choice').forEach(b => b.addEventListener('click', () => {
        const idx = Number(b.dataset.frame);
        if (!islamicDesigns[idx]) return;
        selected = idx;
        document.querySelectorAll('.frame-choice').forEach(x => x.classList.toggle('active', x === b));
        primary.value = islamicDesigns[selected].p; accent.value = islamicDesigns[selected].a;
        if (img) fitImage(); else { const c = getCenter(); imgX = c.x; imgY = c.y; draw(); }
    }));

    function pointer(e) {
        const r = canvas.getBoundingClientRect();
        return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
    }

    canvas.addEventListener('pointerdown', e => {
        if (!img) return; drag = true; canvas.setPointerCapture(e.pointerId);
        const p = pointer(e); lastX = p.x - imgX; lastY = p.y - imgY;
    });
    canvas.addEventListener('pointermove', e => {
        if (!drag) return; const p = pointer(e); imgX = p.x - lastX; imgY = p.y - lastY; draw();
    });
    canvas.addEventListener('pointerup', () => drag = false);
    canvas.addEventListener('pointercancel', () => drag = false);

    zoom.addEventListener('input', () => {
        if (!img) return;
        const c = getCenter(), next = baseScale * Number(zoom.value), ratio = next / scale;
        scale = next; imgX = c.x + (imgX - c.x) * ratio; imgY = c.y + (imgY - c.y) * ratio;
        document.getElementById('zoomVal').textContent = Number(zoom.value).toFixed(2) + '×'; draw();
    });

    [primary, accent].forEach(el => el.addEventListener('input', draw));
    document.getElementById('centerBtn').addEventListener('click', () => { const c = getCenter(); imgX = c.x; imgY = c.y; draw(); });
    document.getElementById('fitBtn').addEventListener('click', fitImage);

    function save(name) { const a = document.createElement('a'); a.download = name; a.href = canvas.toDataURL('image/png'); a.click(); }
    document.getElementById('downloadFinal').addEventListener('click', () => { save('jagannath-sonapur-profile-frame.png'); setStatus('ফ্রেমসহ ছবি ডাউনলোড হয়েছে।'); });
    document.getElementById('downloadFrame').addEventListener('click', () => {
        const old = img, oldX = imgX, oldY = imgY, oldScale = scale;
        img = null; draw(); save('jagannath-sonapur-transparent-frame.png');
        img = old; imgX = oldX; imgY = oldY; scale = oldScale; draw();
        setStatus('Transparent Frame ডাউনলোড হয়েছে।');
    });

    document.getElementById('resetBtn').addEventListener('click', () => {
        img = null; photoInput.value = ''; scale = 1; baseScale = 1; zoom.value = 1;
        document.getElementById('zoomVal').textContent = '1.00×';
        selected = 0; document.querySelectorAll('.frame-choice').forEach((b, i) => b.classList.toggle('active', i === 0));
        primary.value = islamicDesigns[0].p; accent.value = islamicDesigns[0].a;
        const c = getCenter(); imgX = c.x; imgY = c.y; draw(); setStatus('রিসেট সম্পন্ন হয়েছে।');
    });

    document.getElementById('facebookShareBtn').addEventListener('click', () => {
        draw();
        const caption = `${titleInput.value} — ${eventInput.value}\n${EVENT_INFO.dateLines.join(' ')}\n${EVENT_INFO.locationLines.join(', ')}\nFrame Maker: ${MAKER_INFO.name}\nFacebook: ${MAKER_INFO.profileUrl}`;
        canvas.toBlob(async blob => {
            if (!blob) return;
            const file = new File([blob], 'jagannath-sonapur-profile-frame.png', { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
                try { await navigator.share({ files: [file], text: caption }); setStatus('ছবি ও Maker Info শেয়ার মেনুতে পাঠানো হয়েছে।'); return; }
                catch (e) { if (e && e.name === 'AbortError') return; }
            }
            save(file.name);
            if (navigator.clipboard && navigator.clipboard.writeText) { try { await navigator.clipboard.writeText(caption); } catch (_) { } }
            window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(MAKER_INFO.websiteUrl), 'facebook-share', 'width=650,height=550,noopener');
            setStatus('PNG ডাউনলোড ও Maker Info কপি হয়েছে—Facebook পোস্টে ছবিটি যুক্ত করুন।');
        }, 'image/png');
    });



    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    else draw();


    // counter logic start

    // ১. save(name)-এর ঠিক আগে হেল্পারগুলো বসান
    // const STATS_ENDPOINT = '/.netlify/functions/stats';
    // const counterEl = document.getElementById('genCounter');

    // function renderCount(total) {
    //     if (!counterEl) return;
    //     const bnTotal = Number(total || 0).toLocaleString('bn-BD');
    //     counterEl.textContent = `মোট ফ্রেম তৈরি হয়েছে: ${bnTotal}টি`;
    // }

    // async function loadCount() {
    //     try {
    //         const res = await fetch(STATS_ENDPOINT, { cache: 'no-store' });
    //         if (!res.ok) return;
    //         const data = await res.json();
    //         renderCount(data.total);
    //     } catch (_) { }
    // }

    // async function trackGeneration() {
    //     const now = Date.now();
    //     const last = Number(sessionStorage.getItem('last_gen_ts') || 0);
    //     if (now - last < 2500) return;
    //     sessionStorage.setItem('last_gen_ts', String(now));

    //     try {
    //         const res = await fetch(STATS_ENDPOINT, { method: 'POST' });
    //         if (!res.ok) return;
    //         const data = await res.json();
    //         renderCount(data.total);
    //     } catch (_) { }
    // }

    // function save(name) {
    //     const a = document.createElement('a');
    //     a.download = name; a.href = canvas.toDataURL('image/png'); a.click();
    // }

    // // ২. ডাউনলোড ও শেয়ার হ্যান্ডলারে trackGeneration() যুক্ত করুন
    // document.getElementById('downloadFinal').addEventListener('click', () => {
    //     save('jagannath-sonapur-profile-frame.png');
    //     setStatus('ফ্রেমসহ ছবি ডাউনলোড হয়েছে।');
    //     trackGeneration();
    // });

    // document.getElementById('downloadFrame').addEventListener('click', () => {
    //     const old = img, oldX = imgX, oldY = imgY, oldScale = scale;
    //     img = null; draw(); save('jagannath-sonapur-transparent-frame.png');
    //     img = old; imgX = oldX; imgY = oldY; scale = oldScale; draw();
    //     setStatus('Transparent Frame ডাউনলোড হয়েছে।');
    // });

    // // ... resetBtn ...

    // document.getElementById('facebookShareBtn').addEventListener('click', () => {
    //     draw();
    //     const caption = `${titleInput.value} — ${eventInput.value}\n${EVENT_INFO.dateLines.join(' ')}\n${EVENT_INFO.locationLines.join(', ')}\nFrame Maker: ${MAKER_INFO.name}\nFacebook: ${MAKER_INFO.profileUrl}`;
    //     canvas.toBlob(async blob => {
    //         if (!blob) return;
    //         const file = new File([blob], 'jagannath-sonapur-profile-frame.png', { type: 'image/png' });
    //         if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
    //             try {
    //                 await navigator.share({ files: [file], text: caption });
    //                 setStatus('ছবি ও Maker Info শেয়ার মেনুতে পাঠানো হয়েছে।');
    //                 trackGeneration();
    //                 return;
    //             } catch (e) { if (e && e.name === 'AbortError') return; }
    //         }
    //         save(file.name);
    //         trackGeneration();
    //         if (navigator.clipboard && navigator.clipboard.writeText) { try { await navigator.clipboard.writeText(caption); } catch (_) { } }
    //         window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(MAKER_INFO.websiteUrl), 'facebook-share', 'width=650,height=550,noopener');
    //         setStatus('PNG ডাউনলোড ও Maker Info কপি হয়েছে—Facebook পোস্টে ছবিটি যুক্ত করুন।');
    //     }, 'image/png');
    // });

    // // ৩. ফাইলের একদম শেষে প্রাথমিক draw()-এর সাথে loadCount() ডাকুন
    // if (document.fonts && document.fonts.ready) {
    //     document.fonts.ready.then(() => { draw(); loadCount(); });
    // } else {
    //     draw();
    //     loadCount();
    // }

    // google script coun downd

    const SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwbvYBUA_ZU5WGlyl2lfq3tVOIra6PHjSmY7KZbECuaUSURSNEK8h9-dsSowP9FO2Dt/exec';
    const counterEl = document.getElementById('genCounter');

    function getDeviceType() {
        const ua = navigator.userAgent || '';
        if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
        if (/Android/i.test(ua)) return 'Android';
        return 'Desktop';
    }

    function renderCount(total) {
        if (!counterEl) return;
        const bnTotal = Number(total || 0).toLocaleString('bn-BD');
        counterEl.textContent = `মোট ফ্রেম তৈরি হয়েছে: ${bnTotal}টি`;
    }

    async function loadSheetCount() {
        try {
            const res = await fetch(`${SHEET_ENDPOINT}?t=${Date.now()}`, { cache: 'no-store' });
            if (!res.ok) return;
            const data = await res.json();
            if (data && typeof data.total === 'number') {
                renderCount(data.total);
            }
        } catch (_) { }
    }

    async function trackToSheet(action = 'download_final', frameId = '') {
        const now = Date.now();
        const last = Number(sessionStorage.getItem('last_sheet_gen_ts') || 0);
        if (now - last < 2500) return;
        sessionStorage.setItem('last_sheet_gen_ts', String(now));

        const body = JSON.stringify({
            action,
            frame_id: String(frameId || (typeof activeFrame !== 'undefined' ? activeFrame : '')),
            device_type: getDeviceType(),
            page_url: location.href
        });

        try {
            await fetch(SHEET_ENDPOINT, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body
            });
            // no-cors মোডে response পড়া যায় না; তাই একটু পর GET দিয়ে আসল সংখ্যা সিঙ্ক করুন
            setTimeout(loadSheetCount, 1200);
        } catch (_) { }
    }

    function renderCount(total) {
        if (!counterEl) return;
        const bnTotal = Number(total || 0).toLocaleString('bn-BD');
        counterEl.textContent = `মোট ফ্রেম তৈরি হয়েছে: ${bnTotal}টি`;
    }

    async function loadSheetCount() {
        try {
            const res = await fetch(`${SHEET_ENDPOINT}?t=${Date.now()}`, { cache: 'no-store' });
            if (!res.ok) return;
            const data = await res.json();
            if (data && typeof data.total === 'number') {
                renderCount(data.total);
            }
        } catch (_) { }
    }

    // পেজ লোড হলেই চালু হবে
    loadSheetCount();

    // count endpoint
})();