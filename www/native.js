// Native glue for the Capacitor app. Does nothing in a normal browser.
(() => {
  const cap = window.Capacitor;
  if (!cap?.isNativePlatform?.()) return;
  const { App, Filesystem, Share } = cap.Plugins;

  // WebViews ignore <a download>: save the blob to the cache and open the share sheet instead.
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (!this.download || !this.href.startsWith("blob:")) return click.call(this);
    const name = this.download;
    fetch(this.href)
      .then((res) => res.text())
      .then((data) => Filesystem.writeFile({ path: name, data, directory: "CACHE", encoding: "utf8" }))
      .then(({ uri }) => Share.share({ title: name, files: [uri] }))
      .catch((err) => console.warn("Export cancelled or failed", err));
  };

  // Back button: close the bot lab, else open the menu, else leave the app.
  const isShown = (id) => {
    const el = document.getElementById(id);
    return !el.hidden && !el.classList.contains("hidden");
  };
  App.addListener("backButton", () => {
    if (isShown("lab")) document.getElementById("lab-back").click();
    else if (!isShown("menu-overlay")) document.getElementById("btn-menu").click();
    else App.exitApp();
  });
})();
