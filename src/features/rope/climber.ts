const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pi = Math.PI;
type Grab = {
    id: number;
    start: number;
    y: number;
    base: number;
    moved: boolean;
    retry?: HTMLAudioElement;
};
type Fall = {
    time: number;
    from: number;
    drop: number;
    caught: boolean;
};
export function mountClimber(root: HTMLDivElement) {
    const canvas = root.querySelector('canvas')!, ctx = canvas.getContext('2d');
    const actor = root.querySelector('button')!, bubble = actor.querySelector('span')!, cord = root.querySelector('path')!, menu = root.querySelector('nav')!, sound = root.querySelector<HTMLButtonElement>('.rope-sound')!;
    if (!ctx || !menu.showPopover)
        return;
    const c = ctx;
    const sprite = new Image(), reduce = matchMedia('(prefers-reduced-motion: reduce)');
    sprite.src = '/media/mini-lohith.webp';
    root.hidden = false;
    let W = 0, H = 0, S = 1, X = 0, topY = 0, endY = 0, progress = 0;
    function resize() {
        W = root.clientWidth;
        H = root.clientHeight;
        const d = Math.min(2, devicePixelRatio);
        canvas.width = W * d;
        canvas.height = H * d;
        c.setTransform(d, 0, 0, d, 0, 0);
        c.imageSmoothingEnabled = false;
        const gutter = Math.min(100, Math.max(46, W * (W <= 760 ? .06 : .065)));
        S = Math.min(2.25, (gutter - 9) / 37);
        X = Math.round(gutter * .75);
        topY = Math.min(H * .32, Math.max(100, H * .16));
        endY = H - 25 * S - 12;
        wake();
    }
    let audio: AudioContext | undefined, enabled = true;
    try {
        enabled = localStorage.getItem('lohith.rope.mute') !== '1';
    }
    catch { }
    const lines = ["Don't do that!", "No, no, no! Don't do that!", "I AM LOHITH!"];
    const voices = ['dont-lohith-fun', 'no-lohith-fun', 'lohith-voice-fun'].map(name => { const clip = new Audio(); clip.preload = 'none'; clip.src = '/media/' + name + '.wav'; return clip; });
    let current: HTMLAudioElement | null = null, reaction = 0, captionTimer: number | undefined, caption = false;
    function speak(index: number) {
        if (current)
            current.pause();
        clearTimeout(captionTimer);
        caption = true;
        bubble.textContent = lines[index]!;
        const heading = menu.querySelector("strong")!;
        heading.textContent = index === 2 ? lines[2]! : "Portfolio";
        captionTimer = window.setTimeout(() => {
            caption = false;
            heading.textContent = "Portfolio";
            bubble.hidden = true;
            wake();
        }, index === 1 ? 1460 : 1050);
        wake();
        if (!enabled)
            return;
        current = voices[index]!;
        current.currentTime = 0;
        const clip = current;
        clip.play().catch(() => { if (current === clip && drag && enabled)
            drag.retry = clip; });
    }
    function protest() { speak(reaction++ % 2); }
    function fx(type: string, power = 1) {
        if (!enabled)
            return;
        try {
            audio ??= new AudioContext();
            if (audio.state === 'suspended')
                audio.resume();
        }
        catch {
            return;
        }
        function chirp(start: number, mid: number, end: number, len: number, delay = 0, wave: OscillatorType = 'sine', level = .09) {
            if (!audio)
                return;
            if (current && !current.paused)
                level *= .15;
            const osc = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + delay;
            osc.type = wave;
            osc.frequency.setValueAtTime(start, t);
            osc.frequency.exponentialRampToValueAtTime(mid, t + len * .28);
            osc.frequency.exponentialRampToValueAtTime(end, t + len);
            g.gain.setValueAtTime(.0001, t);
            g.gain.linearRampToValueAtTime(level * power, t + .008);
            g.gain.exponentialRampToValueAtTime(.0001, t + len);
            osc.connect(g).connect(audio.destination);
            osc.start(t);
            osc.stop(t + len + .01);
        }
        if (type === 'tug') {
            chirp(180, 440, 129, .33, 0, 'triangle', .14);
            chirp(640, 1100, 430, .17, .07);
        }
        if (type === 'catch') {
            chirp(180, 62, 45, .23, 0, 'sine', .19);
            chirp(270, 730, 200, .28, .04, 'triangle');
        }
        if (type === 'up') {
            chirp(290, 570, 830, .13);
            chirp(550, 1010, 1370, .14, .075);
        }
    }
    function soundLabel() {
        sound.setAttribute('aria-pressed', String(enabled));
        sound.textContent = enabled ? 'Sound on' : 'Sound off';
    }
    soundLabel();
    sound.onclick = () => {
        enabled = !enabled;
        soundLabel();
        try {
            localStorage.setItem('lohith.rope.mute', enabled ? '0' : '1');
        }
        catch { }
        if (enabled)
            fx('up');
        else {
            current?.pause();
            void audio?.suspend();
        }
    };
    let drag: Grab | null = null, pull = 0, velocity = 0, anchor = .45, target = 0, fall: Fall | null = null, Y = 0, previous = 0, pose = 0, skip = false;
    for (const el of [actor, cord]) {
        el.onpointerdown = e => {
            wake();
            if (drag || e.button !== 0)
                return;
            skip = false;
            el.setPointerCapture(e.pointerId);
            drag = { id: e.pointerId, start: e.clientX, y: e.clientY, base: pull, moved: false };
            anchor = clamp(e.clientY / H, .05, .96);
            target = pull;
            if (el === cord) {
                velocity = 380;
                fx('tug', .22);
                protest();
            }
        };
        el.onpointermove = e => {
            if (!drag || drag.id !== e.pointerId)
                return;
            const dx = e.clientX - drag.start;
            if (!drag.moved && Math.hypot(dx, e.clientY - drag.y) > 6) {
                drag.moved = true;
                skip = true;
                if (el === actor)
                    protest();
            }
            if (drag.moved)
                target = clamp(drag.base + dx, -(X - 3 * S), W - X - 3 * S);
        };
        el.onpointerup = e => {
            if (enabled && drag?.id === e.pointerId && drag.retry === current && current)
                current.play().catch(() => { });
        };
        el.onlostpointercapture = e => {
            wake();
            if (!drag || drag.id !== e.pointerId)
                return;
            if (drag.moved)
                fx('tug', clamp(Math.abs(pull) / 100, .35, 1));
            else if (el === cord)
                velocity = Math.min(540, W * .9);
            drag = null;
            target = 0;
        };
    }
    menu.ontoggle = () => {
        const open = menu.matches(':popover-open');
        actor.setAttribute('aria-expanded', String(open));
        wake();
        if (open)
            menu.querySelector('button')?.focus({ preventScroll: true });
    };
    actor.onclick = e => {
        if (skip && e.detail)
            return;
        speak(2);
        if (!menu.matches(':popover-open'))
            menu.showPopover();
        if (!fall && !reduce.matches)
            fall = { time: performance.now(), from: Y, drop: Math.max(0, H - 25 * S - Y), caught: false };
        wake();
    };
    // Keep a vertical handhold around the climber while the free end swings.
    function offset(y: number) {
        const holdTop = Math.max(1, Y - 18 * S), holdBottom = Y + 23 * S, grab = anchor * H;
        const carried = pull * Math.sin(pi / 2 * clamp(Y / grab));
        const hold = clamp(carried, 32 * S - X, W - X - 5 * S);
        const ease = (t: number) => Math.sin(pi / 2 * clamp(t));
        if (y < holdTop) {
            if (grab < holdTop - 10) {
                if (y <= grab)
                    return pull * ease(y / grab);
                return pull + (hold - pull) * ease((y - grab) / (holdTop - grab));
            }
            return hold * ease(y / holdTop);
        }
        if (y <= holdBottom)
            return hold;
        const bend = Math.min(H, Math.max(grab, holdBottom + 24));
        const tail = hold + (pull - hold) * ease((y - holdBottom) / (bend - holdBottom || 1));
        return clamp(tail + clamp(velocity * .025, -W * .045, W * .045) * Math.sin(clamp((y - bend) / Math.max(1, H - bend)) * pi / 2), 3 * S - X, W - X - 3 * S);
    }
    function rope() {
        let d = 'M' + X + ' 0';
        c.beginPath();
        c.moveTo(X, 0);
        for (let i = 1; i <= 160; i++) {
            const y = H * i / 160, x = X + offset(y);
            c.lineTo(x, y);
            d += 'L' + x + ' ' + y;
        }
        cord.setAttribute('d', d);
        const unit = Math.max(1.3, S * .86);
        for (const [width, col] of [[3.3, '#301e22'], [2.5, '#b05b22'], [1.7, '#ffb54c']] as const) {
            c.lineWidth = width * unit;
            c.strokeStyle = col;
            c.stroke();
        }
        c.save();
        c.setLineDash([unit * .75, unit * 1.35]);
        c.lineWidth = unit * 1.8;
        c.strokeStyle = '#783719';
        c.stroke();
        c.translate(-unit * .52, 0);
        c.lineDashOffset = unit * .8;
        c.lineWidth = unit * .85;
        c.strokeStyle = '#ffe394';
        c.stroke();
        c.restore();
    }
    const ink = '#0a1021', blue = '#1854b4', skin = '#ffb452';
    function rect(x: number, y: number, w: number, h: number, color: string) { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); }
    function link(x: number, y: number, a: number, b: number, size: number, color: string) {
        const steps = Math.max(1, Math.ceil(Math.hypot(a - x, b - y)));
        for (let i = 0; i <= steps; i++)
            rect(x + (a - x) * i / steps - size / 2, y + (b - y) * i / steps - size / 2, size, size, color);
    }
    function limb(points: number[], color: string, lit: string) {
        for (const [size, tint, dy] of [[7, ink, 0], [5, color, 0], [2, lit, -1]] as const) {
            for (let j = 0; j < 4; j += 2)
                link(points[j]!, points[j + 1]! + dy, points[j + 2]!, points[j + 3]! + dy, size, tint);
        }
    }
    function hand(x: number, y: number) {
        rect(x - 3, y - 3, 7, 7, ink);
        rect(x - 2, y - 2, 5, 5, '#b5571b');
        rect(x - 2, y - 2, 5, 3, skin);
        rect(x - 2, y - 2, 3, 1, '#ffe082');
        rect(x - 3, y, 2, 2, skin);
    }
    function shoe(x: number, y: number) {
        rect(x - 4, y - 2, 9, 6, ink);
        rect(x - 3, y - 1, 6, 4, '#82411c');
        rect(x - 2, y, 6, 2, '#ce6720');
        rect(x + 2, y, 2, 1, skin);
    }
    function drawMan(y: number, phase: number, slip: number, impact: number) {
        const x = X + offset(y), near = Math.asin(Math.cos(phase)) * 2 / pi, reach = Math.asin(Math.sin(phase)) * 2 / pi;
        const grip = (dy: number) => Math.round((offset(y + dy * S) - offset(y)) / S);
        const bob = Math.round(impact * 2 + Math.abs(near) * 1.5);
        c.save();
        c.translate(Math.round(x), Math.round(y));
        c.scale(S, S);
        const body = -18 + Math.round(slip * -3 + impact * 2), hip = body + 2;
        function leg(side: number) {
            const footY = 15 + side * 4 * near - slip * 5 * side, footX = grip(footY) - 3 - side * 2 - slip * (side > 0 ? 12 : 1);
            limb([hip, 6 + bob, body + 10, 8 - side * 3 * near - slip * 3, footX, footY], side === 1 ? '#254781' : '#152950', '#3c6192');
            shoe(footX, footY);
        }
        leg(-1);
        const farY = -8 - 7 * reach - slip * 7, farX = grip(farY) + slip * 7;
        limb([body + 4, bob, body + 12, 2 + farY * .43, farX, farY], '#123785', blue);
        hand(farX, farY);
        leg(1);
        rect(body - 6, -4 + bob, 14, 13, ink);
        rect(body - 7, -3 + bob, 3, 8, ink);
        rect(body - 5, -4 + bob, 12, 11, blue);
        rect(body - 5, 5 + bob, 12, 2, '#103780');
        rect(body - 6, -5 + bob, 6, 5, '#3277dd');
        rect(body + 4, -3 + bob, 2, 6, '#93cbff');
        if (sprite.complete && sprite.naturalWidth)
            c.drawImage(sprite, 12, 4, 24, 19, body - 12, -23 + bob - Math.round(slip * 2), 24, 19);
        const hy = -8 + 7 * reach - slip * 10, hx = grip(hy) - slip * 31;
        limb([body - 3, -1 + bob, body + 5 - slip * 17, 4 + hy * .35, hx, hy], blue, '#337ae3');
        hand(hx, hy);
        if (slip > .4 || impact > .4) {
            for (let i = 0; i < 3; i++)
                link(body - 12 + i * 4, -25, body - 15 + i * 5, -28 - i % 2 * 2, 2, '#ff5626');
        }
        c.restore();
        actor.style.cssText = 'left:' + (Math.max(0, x - 13 * S - Math.max(22, 18 * S))) + 'px;top:' + (y - Math.max(22, 23 * S)) + 'px;width:' + 36 * S + 'px;height:' + 44 * S + 'px';
    }
    let last = performance.now();
    let dirty = true;
    function frame(now: number) {
        const dt = Math.min(.04, (now - last) / 1000);
        last = now;
        progress = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - H));
        const goal = topY + (endY - topY) * progress;
        if (!dirty && !fall && !drag && Math.abs(goal - Y) < .02 && Math.abs(pull) < .02 && (reduce.matches || Math.abs(velocity) < .05))
            return;
        dirty = false;
        let slip = 0, impact = 0;
        if (reduce.matches)
            fall = null;
        if (fall) {
            const t = (now - fall.time) / 1000;
            if (t < .46) {
                Y = fall.from + fall.drop * (t / .46) ** 2 - Math.max(0, 18 * S - fall.drop) * Math.sin(pi * t / .46);
                slip = Math.sin(pi * t / .46) ** .6;
            }
            else {
                if (!fall.caught) {
                    fall.caught = true;
                    anchor = clamp(Y / H, .1, .9);
                    velocity = Math.min(380, W * .55);
                    fx('catch', .35);
                }
                const u = clamp((t - .65) / 1.48), q = u * u * (3 - 2 * u);
                impact = Math.exp(-10 * (t - .46)) * Math.cos(23 * (t - .46));
                Y = (fall.from + fall.drop) * (1 - q) + goal * q + impact * 3 * S;
                if (u === 1) {
                    fall = null;
                    fx('up', .55);
                }
            }
        }
        else
            Y = reduce.matches ? goal : Y + (goal - Y) * (1 - Math.exp(-12 * dt));
        if (!reduce.matches) {
            velocity += ((target - pull) * (drag ? 440 : 155) - velocity * (drag ? 29 : 6)) * dt;
            pull += velocity * dt;
            if (pull < 3 * S - X) {
                pull = 3 * S - X;
                velocity = Math.max(0, velocity);
            }
            if (pull > W - X - 3 * S) {
                pull = W - X - 3 * S;
                velocity = Math.min(velocity, 0);
            }
            pose += clamp((Y - previous) / S, -dt * 39, dt * 39) * pi / 14;
        }
        else {
            pull = target;
            velocity = 0;
        }
        previous = Y;
        bubble.hidden = !caption || menu.matches(":popover-open");
        c.clearRect(0, 0, W, H);
        rope();
        drawMan(Y, pose + 1.07, slip, impact);
        scheduled = requestAnimationFrame(t => { scheduled = 0; frame(t); });
    }
    let scheduled = 0;
    function wake() {
        dirty = true;
        if (!scheduled)
            scheduled = requestAnimationFrame(t => { scheduled = 0; frame(t); });
    }
    const observer = new ResizeObserver(() => wake());
    observer.observe(document.body);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', wake, { passive: true });
    sprite.onload = wake;
    reduce.addEventListener('change', wake);
    resize();
    Y = previous = topY;
    return () => {
        observer.disconnect();
        window.removeEventListener('resize', resize);
        window.removeEventListener('scroll', wake);
        reduce.removeEventListener('change', wake);
        sprite.onload = null;
        for (const el of [actor, cord])
            el.onpointerdown = el.onpointermove = el.onpointerup = el.onlostpointercapture = null;
        actor.onclick = menu.ontoggle = sound.onclick = null;
        clearTimeout(captionTimer);
        cancelAnimationFrame(scheduled);
        current?.pause();
        void audio?.close();
        root.hidden = true;
    };
}
