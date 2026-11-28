/* Mesin Capit — Gacha Quotes (tab GAME)
   Logika ditulis ulang dari games/mesincapit.html repo lama (mfurqon),
   disesuaikan untuk kotak kaca kecil di dalam tab + event pointer
   (satu handler untuk mouse & sentuh, tanpa double-fire).
   State machine IDLE/BUSY menjaga semua animasi tidak bisa ditumpuk. */
(function () {
    'use strict';

    var $ = function (id) { return document.getElementById(id); };

    /* ---------- Data quotes (sama seperti repo lama) ---------- */
    var QUOTES_URL = 'https://raw.githubusercontent.com/dwyl/quotes/refs/heads/main/quotes.json';
    var quotesPool = [];

    var localFallbackQuotes = [
        { text: "Balas dendam terbaik adalah menjadikan dirimu jauh lebih baik.", author: "Ali bin Abi Thalib" },
        { text: "Kita lebih sering menderita dalam imajinasi daripada dalam kenyataan.", author: "Seneca" },
        { text: "Imajinasi lebih penting daripada sekadar pengetahuan.", author: "Albert Einstein" },
        { text: "Hanya dalam kegelapan pekat kamu bisa melihat bintang-bintang bersinar.", author: "Martin Luther King Jr." },
        { text: "Pendidikan adalah senjata paling ampuh untuk mengubah dunia.", author: "Nelson Mandela" },
        { text: "Waktu adalah koin hidupmu. Jangan biarkan orang lain menghabiskannya untukmu.", author: "Carl Sandburg" },
        { text: "Kemarin saya pintar, maka saya ingin mengubah dunia. Hari ini saya bijak, maka saya mengubah diri saya sendiri.", author: "Jalaluddin Rumi" },
        { text: "Satu-satunya kebijaksanaan sejati adalah menyadari bahwa kamu tidak mengetahui apa-apa.", author: "Socrates" },
        { text: "Bukan kemewahan yang membuat kita bahagia, melainkan ketenangan jiwa.", author: "Epictetus" },
        { text: "Hidup yang tidak pernah diuji adalah hidup yang tidak layak dijalani.", author: "Plato" },
        { text: "Kesabaran itu pahit pada awalnya, namun sangat manis pada akhirnya.", author: "Aristoteles" },
        { text: "Sebuah perjalanan ribuan mil selalu diawali dengan satu langkah kecil.", author: "Lao Tzu" }
    ];

    async function initQuotesData() {
        try {
            var res = await fetch(QUOTES_URL);
            var data = await res.json();
            if (Array.isArray(data)) {
                quotesPool = data.filter(function (q) {
                    if (!q || !q.text) return false;
                    if (q.author && q.author.toLowerCase().includes('buddha')) return false;
                    return true;
                });
            }
        } catch (err) {
            /* gagal fetch (mis. offline): pakai cadangan lokal */
        }
    }
    initQuotesData();

    function getRandomQuote() {
        if (quotesPool.length > 0) {
            return quotesPool[Math.floor(Math.random() * quotesPool.length)];
        }
        return localFallbackQuotes[Math.floor(Math.random() * localFallbackQuotes.length)];
    }

    /* ---------- State ---------- */
    var BALL_COLORS = ['ball-pink', 'ball-sky', 'ball-amber', 'ball-mint', 'ball-violet', 'ball-coral'];
    var CLAW_TOP_Y = 34;
    var CLAW_MIN_X = 118; /* kanan pagar kaca lubang hadiah */
    var GRAB_DX = 30;
    var SLIP_CHANCE = 0.2;

    var initialized = false;
    var balls = []; /* { el, fx (fraksi lebar kotak), bottom, grabbed } */
    var wins = 0;
    var clawX = 0;
    var clawY = CLAW_TOP_Y;
    var clawState = 'IDLE'; /* IDLE | BUSY */
    var moveDir = 0;

    function glass() { return $('claw-glass'); }
    function boxW() { return glass().clientWidth || 280; }
    function boxH() { return glass().clientHeight || 290; }

    function clampClawX() {
        clawX = Math.max(CLAW_MIN_X, Math.min(clawX, boxW() - 30));
    }

    function updateClawTransform() {
        $('claw-unit').style.transform = 'translate3d(' + (clawX - 28) + 'px,' + clawY + 'px,0)';
    }

    function updateStatus() {
        $('claw-count').textContent = 'Bola: ' + balls.length;
        $('claw-wins').textContent = 'Menang: ' + wins;
    }

    /* ---------- Bola ---------- */
    function shuffledColors() {
        var arr = BALL_COLORS.slice();
        for (var i = arr.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
        }
        return arr;
    }

    function createBall(fx, bottom, delayMs, colorClass) {
        var el = document.createElement('div');
        el.className = 'claw-ball ' + colorClass;
        el.style.left = (fx * boxW()) + 'px';
        el.style.bottom = (boxH() + 40) + 'px';
        el.style.transition = 'none';
        $('claw-balls').appendChild(el);

        var ball = { el: el, fx: fx, bottom: bottom, grabbed: false };
        balls.push(ball);

        setTimeout(function () {
            el.style.transition = 'bottom 0.65s cubic-bezier(0.34, 1.4, 0.64, 1)';
            el.style.bottom = bottom + 'px';
        }, delayMs);
        return ball;
    }

    function spawnBalls() {
        $('claw-balls').innerHTML = '';
        balls = [];
        var colors = shuffledColors();
        /* Piramida 3-2-1. fx 0.44 ke kanan supaya tidak di bawah pagar kaca. */
        var layout = [
            { fx: 0.44, bottom: 8 }, { fx: 0.68, bottom: 8 }, { fx: 0.92, bottom: 8 },
            { fx: 0.56, bottom: 36 }, { fx: 0.80, bottom: 36 },
            { fx: 0.68, bottom: 64 }
        ];
        layout.forEach(function (pos, i) {
            createBall(pos.fx, pos.bottom, i * 45, colors[i]);
        });
    }

    function initBalls() {
        if (clawState !== 'IDLE') return;
        clawX = boxW() / 2;
        clawY = CLAW_TOP_Y;
        $('claw-unit').style.transition = 'none';
        updateClawTransform();
        spawnBalls();
        updateStatus();
    }

    /* Posisi X bola disimpan sebagai fraksi lebar kotak, jadi aman saat resize. */
    function relayoutBalls() {
        var w = boxW();
        balls.forEach(function (b) {
            if (!b.grabbed) b.el.style.left = (b.fx * w) + 'px';
        });
        clampClawX();
        updateClawTransform();
    }

    window.addEventListener('resize', function () {
        if (initialized) relayoutBalls();
    });

    /* ---------- Gerak capit (requestAnimationFrame, hanya saat IDLE) ---------- */
    function loopMovement() {
        if (moveDir !== 0 && clawState === 'IDLE') {
            clawX += moveDir * 5;
            clampClawX();
            updateClawTransform();
        }
        requestAnimationFrame(loopMovement);
    }
    loopMovement();

    /* Pengaman: semua langkah animasi jalan lewat later(). Kalau satu langkah
       error (mis. elemen tidak ketemu), mesin dikembalikan ke IDLE supaya
       tidak nyangkut dalam keadaan BUSY selamanya. */
    function failSafe() {
        balls.forEach(function (b) {
            if (b.grabbed) {
                $('claw-balls').appendChild(b.el);
                b.el.style.transition = 'none';
                b.el.style.left = (b.fx * boxW()) + 'px';
                b.el.style.bottom = '8px';
                b.el.style.transform = 'translateX(-50%)';
                b.grabbed = false;
                b.bottom = 8;
            }
        });
        var unit = $('claw-unit');
        if (unit) unit.classList.remove('closed');
        clawX = boxW() / 2;
        clawY = CLAW_TOP_Y;
        if (unit) {
            unit.style.transition = 'transform 0.6s ease-out';
            updateClawTransform();
        }
        clawState = 'IDLE';
        $('claw-drop').classList.remove('disabled');
        showToast('Ups, capitnya nyangkut — coba lagi ya!');
    }

    function later(fn, ms) {
        setTimeout(function () {
            try {
                fn();
            } catch (err) {
                failSafe();
            }
        }, ms);
    }

    /* ---------- Urutan capit ---------- */
    function executeDrop() {
        if (clawState !== 'IDLE') return;
        if (balls.length === 0) {
            showToast('Bola habis! Klik tombol ISI ULANG.');
            return;
        }
        clawState = 'BUSY';
        moveDir = 0;
        $('claw-drop').classList.add('disabled');

        var h = boxH();
        var target = null;
        var highestBottom = -1;
        balls.forEach(function (b) {
            if (b.grabbed) return;
            var bx = b.fx * boxW();
            if (Math.abs(bx - clawX) < GRAB_DX && b.bottom > highestBottom) {
                highestBottom = b.bottom;
                target = b;
            }
        });

        var dropY = h - 62;
        if (target) dropY = h - highestBottom - 58;

        var unit = $('claw-unit');
        unit.style.transition = 'transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
        clawY = dropY;
        updateClawTransform();

        later(function () {
            unit.classList.add('closed');

            if (target) {
                target.grabbed = true;
                $('claw-assembly').appendChild(target.el);
                target.el.style.transition = 'none';
                target.el.style.left = '50%';
                target.el.style.bottom = '-16px';
                target.el.style.transform = 'translateX(-50%)';
            }

            later(function () {
                clawY = CLAW_TOP_Y;
                updateClawTransform();

                later(function () {
                    if (!target) {
                        unit.classList.remove('closed');
                        showToast('Zonk! Capit tidak pas.');
                        resetMachine();
                        return;
                    }

                    if (Math.random() < SLIP_CHANCE) {
                        /* Bola tergelincir: jatuh kembali ke tumpukan. */
                        unit.classList.remove('closed');
                        var safeFx = Math.max(clawX, CLAW_MIN_X + 8) / boxW();
                        $('claw-balls').appendChild(target.el);
                        target.el.style.left = (safeFx * boxW()) + 'px';
                        target.el.style.bottom = (h - 95) + 'px';
                        later(function () {
                            target.el.style.transition = 'bottom 0.5s cubic-bezier(0.34, 1.4, 0.64, 1)';
                            target.el.style.bottom = '8px';
                            later(function () {
                                target.el.style.transition = 'none';
                                target.grabbed = false;
                                target.fx = safeFx;
                                target.bottom = 8;
                                showToast('Yah, bolanya tergelincir!');
                                resetMachine();
                            }, 500);
                        }, 40);
                        return;
                    }

                    /* Bawa ke lubang hadiah, buka capit, bola jatuh. */
                    clawX = 48;
                    updateClawTransform();

                    later(function () {
                        unit.classList.remove('closed');
                        glass().appendChild(target.el);
                        target.el.style.transition = 'none';
                        target.el.style.left = '48px';
                        target.el.style.transform = 'translateX(-50%)';
                        target.el.style.bottom = (h - clawY - 52) + 'px';
                        void target.el.offsetHeight; /* paksa reflow supaya animasi jatuh jalan */
                        target.el.style.transition = 'bottom 0.55s cubic-bezier(0.55, 0.055, 0.675, 0.19)';
                        target.el.style.bottom = '-60px';

                        later(function () {
                            target.el.remove();
                            balls = balls.filter(function (b) { return b !== target; });
                            wins++;
                            updateStatus();
                            openQuoteModal();
                            resetMachine();
                        }, 550);
                    }, 800);
                }, 800);
            }, 400);
        }, 800);
    }

    function resetMachine() {
        clawX = boxW() / 2;
        clawY = CLAW_TOP_Y;
        var unit = $('claw-unit');
        unit.style.transition = 'transform 0.6s ease-out';
        updateClawTransform();
        later(function () {
            unit.style.transition = 'none';
            clawState = 'IDLE';
            $('claw-drop').classList.remove('disabled');
        }, 600);
    }

    /* ---------- Modal quote & toast ---------- */
    function openQuoteModal() {
        var q = getRandomQuote();
        $('claw-quote-text').textContent = '"' + q.text + '"';
        $('claw-quote-author').textContent = '— ' + (q.author || 'Anonim');
        $('claw-modal').style.display = 'flex';
    }

    window.clawCloseModal = function () {
        $('claw-modal').style.display = 'none';
    };

    var toastTimer = null;
    function showToast(msg) {
        var t = $('claw-toast');
        t.textContent = msg;
        t.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2500);
    }

    function fallbackCopy(text, done) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { /* diam */ }
        document.body.removeChild(ta);
    }

    function onCopyQuote() {
        var text = $('claw-quote-text').textContent + ' ' + $('claw-quote-author').textContent;
        var done = function () { showToast('Quote berhasil disalin!'); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
        } else {
            fallbackCopy(text, done);
        }
    }

    /* ---------- Kontrol (pointer events: satu handler utk mouse & sentuh) ---------- */
    function bindControls() {
        var left = $('claw-left');
        var right = $('claw-right');

        var stop = function () { moveDir = 0; };
        left.addEventListener('pointerdown', function (e) { e.preventDefault(); moveDir = -1; });
        right.addEventListener('pointerdown', function (e) { e.preventDefault(); moveDir = 1; });
        [left, right].forEach(function (btn) {
            btn.addEventListener('pointerup', stop);
            btn.addEventListener('pointercancel', stop);
            btn.addEventListener('pointerleave', stop);
            btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        });

        $('claw-drop').addEventListener('pointerdown', function (e) {
            e.preventDefault();
            executeDrop();
        });

        $('claw-refill').addEventListener('click', function () {
            if (clawState !== 'IDLE') return;
            initBalls();
            showToast('Bola berhasil diisi ulang!');
        });

        $('claw-copy').addEventListener('click', onCopyQuote);
        document.querySelector('.claw-machine').addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }
    bindControls();

    /* ---------- Init malas: baru jalan saat tab GAME pertama kali dibuka,
       karena lebar kotak kaca = 0 selama tab masih display:none. ---------- */
    window.clawGameInit = function () {
        if (!initialized) {
            initialized = true;
            initBalls();
        } else {
            relayoutBalls();
        }
    };
})();
