import { chromium } from "playwright";
import { paths, card } from "../src/content/search.ts";
import { mkdir } from "node:fs/promises";

await mkdir("public/share", { recursive: true });
const browser = await chromium.launch({channel:"chrome"});
try {
  const page = await browser.newPage({viewport:{width:1200,height:630}});
  for (const [i,path] of paths.entries()) {
    const {headline,line,byline,path:file} = card(path);
    await page.setContent(`<!doctype html><style>
    body{margin:0;background:#f8f3e6;color:#181c25;font:32px Arial;overflow:hidden}
    main{position:absolute;inset:48px 62px;border-block:2px solid}
    header,footer{display:flex;align-items:center;justify-content:space-between;font:bold 23px monospace;letter-spacing:2px;text-transform:uppercase;position:absolute;left:0;right:0;top:24px}
    header b{color:#183ec7}
    h1{position:absolute;top:155px;margin:0;letter-spacing:-.065em;font:bold italic ${headline.startsWith("AI HACK")?80:headline.length>12?100:126}px/130px Georgia;color:#183ec7}
    p{position:absolute;top:338px;margin:0;font:36px Georgia}
    footer{bottom:24px;top:auto;text-transform:none;letter-spacing:0;font:bold 26px Arial}
    aside{position:absolute;right:15px;top:147px;width:222px;height:222px;background:#183ec7;transform:rotate(9deg);border:8px solid white;box-shadow:0 2px 9px #14121638;display:grid;place-items:center;color:white;font:bold italic 100px Georgia;letter-spacing:-9px}
    aside:before{content:"";position:absolute;top:-20px;background:#ecd28bcf;width:110px;height:34px;transform:rotate(-15deg)}
    svg{position:absolute;top:296px;left:0}
    </style><main><header>In the Making <b>Hyderabad / India</b></header>
    <h1>${headline}</h1><svg width="510" height="30"><path d="M5 21Q205 -3 498 15Q255 8 105 24" fill="none" stroke="#e84e24" stroke-width="7" stroke-linecap="round"/></svg>
    <p>${line}</p><aside>LA.</aside><footer>${byline}<span>0${i+1} / 09</span></footer></main>`);
    if(await page.evaluate(()=>["h1","p"].some(s=>document.querySelector(s).getBoundingClientRect().right>document.querySelector("aside").getBoundingClientRect().left-15))) throw Error("Overlap "+headline);
    await page.screenshot({path:"public"+file});
  }
}finally{await browser.close()}
