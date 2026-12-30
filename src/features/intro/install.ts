const key = "lohith.intro.v1";

export function installIntro(root: HTMLElement) {
  const play = root.querySelector<HTMLButtonElement>(".intro-play")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const nav = navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}; deviceMemory?: number};
  const constrained = matchMedia("(pointer: coarse) and (max-height: 480px)").matches || nav.connection?.saveData || /2g/.test(nav.connection?.effectiveType ?? "") ||
    (nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency || 8) <= 2;
  let cancel = () => {};
  let disposed = false;

  function request(manual: boolean) {
    cancel();
    const controller = new AbortController();
    cancel = () => controller.abort();
    const { signal } = controller;
    // Navigation or a skip while the optional chunk loads must win.
    for (const event of ["keydown","wheel","pointerdown","touchstart","scroll","pagehide","hashchange","popstate","blur","resize"]) {
      window.addEventListener(event, cancel, {capture:true,passive:true,signal});
    }
    import("./timeline").then(({ runIntro }) => {
      if (signal.aborted) return;
      controller.abort();
      if (disposed || reduced.matches || document.hidden || (!manual && performance.now() > 700)) return;
      cancel = runIntro(root, manual, reduced);
    }).catch(() => {
      controller.abort();
      play.hidden = true;
    });
  }

  function preference() {
    cancel();
    play.hidden = reduced.matches;
  }
  preference();
  play.onclick = () => request(true);
  reduced.addEventListener("change", preference);
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (!reduced.matches && !constrained && !location.hash && !location.search && !scrollY &&
      navigation?.type === "navigate" && document.activeElement === document.body) {
    try {
      const state = localStorage.getItem(key);
      if (state === "seen") play.textContent = "Replay intro";
      else if (!state) {
        // Never start an expensive automatic sequence after a slow hydration.
        localStorage.setItem(key,"offered");
        if (performance.now() < 550) request(false);
      }
    } catch { /* Keep the readable page. */ }
  }
  return () => {
    disposed = true;
    cancel();
    reduced.removeEventListener("change", preference);
    play.onclick = null;
  };
}
