import {readFileSync} from "node:fs";
import {gzipSync} from "node:zlib";
const response=await fetch("http://127.0.0.1:"+(process.env.PORT||3060)+"/work/spotifyiq");
if(!response.ok)throw Error("Missing SpotifyIQ case");
const html=await response.text();
const paths=new Set([...html.matchAll(/\/_next\/static\/[^"]+?\.(?:js|css)/g)].map(m=>decodeURIComponent(m[0].replace("/_next/",".next/"))));
for(const type of ["js","css","html",...process.argv.slice(2)]){
  const files=type==="html"?[Buffer.from(html)]:type.startsWith(".")?[readFileSync(type)]:
    [...paths].filter(p=>p.endsWith("."+type)).map(p=>readFileSync(p));
  console.log(type,files.length,"files",files.reduce((n,f)=>n+f.length,0),"raw",files.reduce((n,f)=>n+gzipSync(f).length,0),"gzip");
}
