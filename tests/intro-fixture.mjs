// Prepare the local image optimizer in an isolated browser context. A cold
// server can exceed the product's 500 ms asset deadline on the first request.
export async function preparePrints(browser,baseURL,width,height){
  const warm=await browser.newPage({baseURL,viewport:{width,height},reducedMotion:"reduce"});
  try {
    await warm.goto("/#top");
    await warm.locator(".stack img").evaluateAll(images=>Promise.all(images.map(img=>{
      img.loading="eager";
      return img.decode();
    })));
  } finally { await warm.close(); }
}
