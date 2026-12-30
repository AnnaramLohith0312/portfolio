import Image from "next/image";
import type { memories } from "@/content/memories";

export function MemoryPhoto({ item, front = false, backing = false }: {
  item: typeof memories[number];
  front?: boolean;
  backing?: boolean;
}) {
  const art = item.art === "ai-hack-stage" ? "ai-hack-group" : item.art;
  return (
    <div className={`art ${art}`}>
      <Image fill sizes={backing ? "128px" : front
          ? "(max-width: 430px) 54vw, (max-width: 760px) 315px, (max-width: 1440px) 28vw, 390px"
          : "(max-width: 760px) 86vw, 390px"}
        fetchPriority={front ? "high" : "low"} loading={front ? "eager" : "lazy"}
        src={`/media/${art}.webp`} alt={item.alt} />
    </div>
  );
}
