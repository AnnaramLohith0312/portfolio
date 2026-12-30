import { createHmac } from "node:crypto";
import { topics, type Topic } from "./topics.ts";

function email(value: string) {
  if (value.length > 254) return false;
  const [local,domain,...extra] = value.split("@");
  if (!local || local.length > 64 || !domain?.includes(".") || extra.length) return false;
  return local.split(".").every(part=>/^[a-z0-9_'+%-]+$/i.test(part)) &&
    domain.split(".").every(part=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part));
}

export function configuration(env: Record<string, string | undefined>) {
  if (env.CONTACT_DISABLED === "1") return;
  const { CONTACT_ORIGIN: origin, CONTACT_FROM: from, CONTACT_TO: to, RESEND_API_KEY: key } = env;
  if (!origin || !from || !to || !key || /[^!-~]/.test(key) || !email(from) || !email(to)) return;
  try {
    const url = new URL(origin);
    if (url.origin !== origin || !(url.protocol === "https:" ||
      (url.protocol === "http:" && ["localhost","127.0.0.1"].includes(url.hostname)))) return;
    return { origin, from, to, key };
  } catch { return; }
}

async function readDraft(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return;
  const decoder = new TextDecoder("utf-8", {fatal:true});
  let size = 0, body = "";
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 16384) {
      void reader.cancel().catch(()=>{});
      return;
    }
    body += decoder.decode(value,{stream:true});
  }
  const data = JSON.parse(body + decoder.decode());
  if (!data || Object.keys(data).length !== 4) return;
  const {name, reply, topic, message} = data;
  if (typeof name !== "string" || !name.trim() || name.length > 80 || /[\r\n\p{Cc}]/u.test(name) ||
      typeof reply !== "string" || !email(reply) ||
      typeof topic !== "string" || !Object.hasOwn(topics,topic) ||
      typeof message !== "string" || !message.trim() || message.length > 2000 ||
      /\p{Cc}/u.test(message.replace(/[\r\n\t]/g,""))) return;
  return {name:name.trim(), reply, topic:topics[topic as Topic], message:message.trim()};
}

export function createHandler(send = fetch, timeout = 6000, now = Date.now) {
  const recent = new Map<string,number>();
  const pending = new Set<string>();
  let attempts: number[] = [];
  return async (request: Request, env: Record<string,string | undefined>) => {
    const config = configuration(env);
    if (!config) return 503;
    if (request.headers.get("origin") !== config.origin) return 403;
    if (!/^application\/json(?:;|$)/i.test(request.headers.get("content-type") ?? "")) return 415;
    if (Number(request.headers.get("content-length")) > 16384) return 413;
    const draft = await readDraft(request).catch(()=>undefined);
    if (!draft) return 400;
    const {name, reply, topic, message} = draft;
    const payload = JSON.stringify({
      from:config.from, to:[config.to], reply_to:reply, subject:"Portfolio · " + topic,
      text:name + " (" + reply + ")\n\n" + message,
    });
    const digest = (value:string) => createHmac("sha256",config.key).update(value).digest("hex");
    const key = digest(payload);
    const sender = digest(reply.toLowerCase());
    const time = now();
    for (const [id,expires] of recent) if (expires <= time) recent.delete(id);
    if (pending.has(key) || recent.has(key)) return 409;
    attempts = attempts.filter(t=>t>time-60000);
    if (recent.has(sender) || attempts.length >= 10) return 429;
    attempts.push(time);
    recent.set(sender,time+30000);
    pending.add(key);
    const signal = AbortSignal.timeout(timeout);
    try {
      const result = await send("https://api.resend.com/emails", {
        method:"POST", signal, redirect:"error", body:payload,
        headers:{"Content-Type":"application/json", Authorization:"Bearer "+config.key, "Idempotency-Key":key},
      });
      if (!result.ok) return 502;
      const receipt = await result.json();
      if (typeof receipt?.id !== "string" || !receipt.id.trim()) return 502;
      recent.set(key,now()+600000);
      return 200;
    } catch {
      return signal.aborted ? 504 : 502;
    } finally {
      pending.delete(key);
    }
  };
}
