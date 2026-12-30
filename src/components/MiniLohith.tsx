import Image from "next/image";
import { useEffect, useRef } from "react";

export function MiniLohith() {
  const sprite = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const image = sprite.current!;
    const link = image.closest("a")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let idle: number | undefined;
    function stop() {
      clearTimeout(idle);
      if (image.classList.contains("walking") && !image.classList.contains("jumping")) {
        image.classList.add("settling");
      }
      image.classList.remove("walking");
    }
    function reset() {
      clearTimeout(idle);
      image.classList.remove("walking", "jumping", "settling");
    }
    function walk(event: PointerEvent) {
      if (motion.matches || event.pointerType === "touch") return;
      image.classList.remove("settling");
      image.classList.add("walking");
      clearTimeout(idle);
      idle = window.setTimeout(stop, 130);
    }
    function jump() {
      if (motion.matches || image.classList.contains("jumping")) return;
      image.classList.remove("settling");
      image.classList.add("jumping");
    }
    function land(event: AnimationEvent) {
      if (event.animationName === "mini-jump") image.classList.remove("jumping");
      if (event.animationName === "mini-settle") image.classList.remove("settling");
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        window.addEventListener("pointermove", walk, {passive:true});
      } else {
        window.removeEventListener("pointermove", walk);
        reset();
      }
    });
    observer.observe(link);
    link.addEventListener("click", jump);
    image.addEventListener("animationend", land);
    document.documentElement.addEventListener("pointerleave", stop);
    window.addEventListener("blur", reset);
    motion.addEventListener("change", reset);
    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", walk);
      link.removeEventListener("click", jump);
      image.removeEventListener("animationend", land);
      document.documentElement.removeEventListener("pointerleave", stop);
      window.removeEventListener("blur", reset);
      motion.removeEventListener("change", reset);
      reset();
    };
  }, []);
  return <Image ref={sprite} className="mini-lohith" src="/media/mini-lohith.webp"
    alt="" width={1200} height={48} draggable={false} unoptimized fetchPriority="low"/>;
}
