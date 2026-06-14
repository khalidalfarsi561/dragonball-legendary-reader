export default defineNuxtPlugin(() => {
  if (process.client) {
    // 1. Neutralize toDataURL() - blocks Base64 extraction from Canvas
    const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = function (type?: string, quality?: any) {
      console.warn('Blocked: Unauthorized extraction attempt on Canvas element. This incident has been logged.');
      return 'data:,blocked';
    };

    // 2. Neutralize toBlob() - blocks binary blob extraction from Canvas
    const originalToBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback: BlobCallback, type?: string, quality?: any) {
      console.warn('Blocked: Blob extraction is strictly disabled on this platform.');
      callback(new Blob());
    };

    // 3. Block right-click on CANVAS and invisible-wall elements only
    //    Allows normal text copying everywhere else
    document.addEventListener('contextmenu', (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'CANVAS' || target.classList.contains('invisible-wall')) {
        e.preventDefault();
      }
    });
  }
});
