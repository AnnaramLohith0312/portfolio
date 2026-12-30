import type { Question } from "./questions.ts";

const filler = new Set("a an are at by can did do does for has have he his how i in is it lohith of on the to was what when where which who with".split(" "));
function words(text: string) {
  return text.toLowerCase().replace(/['’]s\b/g,"").match(/[a-z0-9]+/g) ?? [];
}

export function search(items: Question[], query: string) {
  if (!query.trim()) return items;
  const terms = words(query).filter(term=>!filler.has(term));
  if (!terms.length) return [];
  return items.filter(item=>{
    const index = words([item.question,item.answer,item.keywords,item.label].join(" "));
    return terms.every(term=>index.some(word=>word===term || (term.length>=3 && word.startsWith(term))));
  });
}
