import {chromium} from "playwright";
import {readFile} from "node:fs/promises";
const dir=process.env.CAPTURE_DIR;
if(!dir)throw Error("Set CAPTURE_DIR to the release screenshots directory");
const browser=await chromium.launch({channel:"chrome"});
try {
  const p=await browser.newPage({viewport:{width:1260,height:850}});
  for(const name of ["home","voca"]){
    const cells=[];
    for(const width of [1440,390]){
      const ref=name==="home"?(width===1440?"desktop-hero":"phone-hero"):"voca-"+width;
      for(const [label,path] of [["Phase 04","../.portfolio/design/"+ref],["Phase 18",dir+"/"+name+"-"+width]]){
        const data=await readFile(path+".png");
        cells.push(`<div>${label} · ${name} · ${width}px<img src="data:image/png;base64,${data.toString("base64")}"></div>`);
      }
    }
    await p.setContent(`<style>body{display:grid;grid-template-columns:1fr 1fr;gap:20px;padding:18px;background:#26303c;color:white;font:18px system-ui}div{text-align:center}img{display:block;margin:10px auto;width:590px}div:nth-child(n+3) img{width:310px}</style>`+cells.join(""));
    await p.screenshot({path:dir+"/compare-"+name+".png",fullPage:true});
  }
}finally{await browser.close()}
