import { getImageProps } from "next/image";

const key = "lohith.intro.v1";
const range = (value: number, start: number, end: number) =>
  Math.max(0, Math.min(1, (value - start) / (end - start)));
const smooth = (x: number) => x * x * (3 - 2 * x);

export function runIntro(root: HTMLElement, manual: boolean, reduced: MediaQueryList) {
  const get = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const hero = root.closest<HTMLElement>(".hero")!;
  const play = get<HTMLButtonElement>(".intro-play");
  const skip = get<HTMLButtonElement>(".intro-skip");
  const layer = get(".intro-layer");
  const wall = get(".intro-backdrop");
  const track = get(".intro-track");
  const cover = get(".final-cover");
  const halves = root.querySelectorAll<HTMLElement>(".cover-half");
  const posters = root.querySelectorAll<HTMLElement>(".intro-track .poster");
  const marks = root.querySelectorAll<SVGElement>(".scribble");
  const bridge = get(".bridge");
  const frame = get(".intro-frame");
  const shots = root.querySelectorAll<HTMLElement>(".intro-shot");
  const clips = Array.from(root.querySelectorAll<HTMLVideoElement>("video"));
  const controller = new AbortController();
  const { signal } = controller;
  const options = {signal, capture:true, passive:true};
  let raf = 0;
  let started = false;
  let expiry = 0;
  function stop() {
    if (signal.aborted) return;
    controller.abort();
    clearTimeout(expiry);
    cancelAnimationFrame(raf);
    for (const video of clips) {
      video.pause();
      video.removeAttribute("src");
      video.removeAttribute("poster");
      video.load();
    }
    layer.hidden = true;
    hero.classList.remove("presenting");
    hero.style.removeProperty("--name-in");
    hero.style.removeProperty("--draw");
    if (started) play.textContent = "Replay intro";
    if (document.activeElement === skip) play.focus({preventScroll:true});
  }

  for (const kind of ["keydown","wheel","pointerdown","touchstart","scroll","pagehide","hashchange","popstate","blur"]) {
    window.addEventListener(kind, stop, options);
  }
  window.addEventListener("resize", stop, {signal});
  document.addEventListener("visibilitychange", stop, options);
  skip.addEventListener("click", stop, {signal});
  expiry = window.setTimeout(stop, manual ? 6000 : 500);
  function loadClip(video: HTMLVideoElement) {
    video.muted = true;
    video.poster = "/media/" + video.dataset.clip + "-still.webp";
    video.style.backgroundImage = 'url("' + video.poster + '")';
    video.src = "/media/" + video.dataset.clip + ".mp4";
    video.preload = "auto";
    video.load();
  }

  // Reuse the decoded front print. The hidden backing prints are not prerequisites.
  const front = hero.querySelector<HTMLImageElement>(".front img")!;
  const photos = [front];
  const sources = new Set<string>();
  for (const shot of shots) {
    let src = shot.dataset.src!;
    if (shot.matches(".ai-hack-group,.team-azure")) {
      src = shot.matches(".ai-hack-group") && front.closest(".ai-hack-group") && front.currentSrc
        ? front.currentSrc
        : getImageProps({src,width:320,height:240,alt:""}).props.src;
      shot.style.backgroundImage = 'url("' + src + '")';
      if (shot.matches(".ai-hack-group")) frame.style.setProperty("--landing-photo",shot.style.backgroundImage);
    }
    sources.add(src);
  }
  for (const src of sources) {
    const image = new Image();
    image.src = src;
    photos.push(image);
  }
  Promise.all(photos.map(image => {
    image.loading = "eager";
    return image.decode();
  })).then(() => {
    if (signal.aborted) return;
    if (document.fonts.status !== "loaded" || reduced.matches || document.hidden ||
        (!manual && (location.hash || scrollY || performance.now() > 1500))) return stop();
    clearTimeout(expiry);
    try { localStorage.setItem(key,"seen"); } catch { /* Optional storage. */ }
    // Reset only after readiness succeeds. The stack keeps its real layout.
    hero.dispatchEvent(new Event("introstart"));
    const target = hero.querySelector<HTMLElement>(".front .art")!;
    const rect = target.getBoundingClientRect();
    const w = target.offsetWidth, h = target.offsetHeight;
    if (!w || !h) return stop();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    const fit = Math.min(innerWidth / 575, innerHeight / 795);
    const travel = innerWidth / fit / 2 + 350;
    const angle = parseFloat(getComputedStyle(hero).getPropertyValue("--tilt"));
    frame.style.width = w + "px";
    frame.style.height = h + "px";
    for (const video of clips) {
      video.style.opacity = "0";
      if (video.dataset.clip === "study") loadClip(video);
    }
    started = true;
    layer.hidden = false;
    hero.classList.add("presenting");
    const start = performance.now();
    const attempted = new Set<HTMLVideoElement>();
    function tick(now: number) {
      const t = now - start;
      if (t >= 10000) return stop();
      const ease = (a:number,b:number) => smooth(range(t,a,b));
      // Hold each composition, accelerate between prints, then settle again.
      const close = 1-.13*ease(0,970)-.87*ease(970,1560);
      const insert = ease(2350,2790);
      const night = ease(3540,3980);
      const pan = (insert+night)/2;
      const lead = ease(5330,5850);
      const wide = ease(7370,7770);
      const title = 1-(1-range(t,7680,8110))**3;
      const tear = ease(9120,9550);
      const pull = ease(9160,9590);
      const drift = .09*(ease(3980,5330)-lead+ease(5850,7370)-wide);
      const zoom = fit*(1+1.15*close+.4*(insert-night)+drift-.34*wide);
      const center = 550*(pan+lead-wide)-30*(insert-night);
      const rise = 89*close-211*(insert-night);
      track.style.transform = `scale(${zoom}) rotate(${3*close-3*pan+3*lead}deg) translate(${-center}px,${rise}px)`;
      track.style.opacity = String(1-ease(7820,8210)*.9);
      posters.forEach((poster,i)=>{
        const strength = [1-pan,pan-lead,lead][i]!;
        poster.style.opacity = String(.29+.71*Math.max(strength,wide));
        marks[i]!.style.strokeDashoffset = String(1-ease([520,4120,6020][i]!,[1320,4750,6650][i]!));
      });
      bridge.style.opacity = String(ease(2340,2660)*(1-ease(3560,3950)));
      for (const video of clips) {
        const cue = video.dataset.clip === "study" ? 580 : 5490;
        if (t >= 3000 && !video.hasAttribute("src")) loadClip(video);
        if (t >= cue && video.style.opacity !== "1") video.style.opacity = "1";
        if (t < cue || attempted.has(video) || video.readyState < 2 || t > cue+410) continue;
        attempted.add(video);
        void video.play().catch(() => { /* Native poster stays visible. */ });
      }
      cover.style.transform = `translateY(${(1-title)*innerHeight}px) scale(${fit*(.83+.17*title)}) rotate(${12*(1-title)}deg)`;
      cover.style.setProperty("--hub-in",String(1-ease(7840,8240)));
      cover.style.setProperty("--ink-in",String(1-ease(8210,8560)));
      halves.forEach((half,i)=>{
        const direction = i ? 1 : -1;
        half.style.transform = `translateX(${direction*travel*tear}px) rotate(${direction*tear*12}deg)`;
      });
      wall.style.clipPath = tear===0 ? "none" : `polygon(0 0,${50-52*tear}% 0,${50-52*tear}% 100%,${50+52*tear}% 100%,${50+52*tear}% 0,100% 0,100% 100%,0 100%)`;
      const left = innerWidth/2 + (x-innerWidth/2)*pull;
      const top = innerHeight/2 + (y-innerHeight/2)*pull;
      frame.style.transform = `translate3d(${left-w/2}px,${top-h/2}px,0) rotate(${angle*pull}deg) scale(${fit*460/w*(1-pull)+pull})`;
      frame.style.opacity = String(ease(9140,9290)*(1-ease(9590,9690)));
      hero.style.setProperty("--name-in",String(ease(9590,9770)));
      hero.style.setProperty("--draw",String(1-range(t,9660,10000)));
      raf = requestAnimationFrame(tick);
    }
    tick(start);
  }).catch(() => { if (!signal.aborted) stop(); });
  return stop;
}
