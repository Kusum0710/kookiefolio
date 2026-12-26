/* Opens the panel named in the address, so /#projects can be shared and Back works. */
(() => {
  const panels = [...document.querySelectorAll("dialog.panel")];
  function sync() {
    const wanted = panels.find((p) => "#" + p.id === location.hash);
    panels.forEach((p) => { if (p.open && p !== wanted) p.close(); });
    if (!wanted || wanted.open) return;
    wanted.showModal();
    wanted.scrollTop = 0;
    if (wanted.id === "terminal" && matchMedia("(hover: hover)").matches) document.getElementById("cmd").focus();
  }
  panels.forEach((p) => {
    p.querySelector(".close").addEventListener("click", (e) => { e.preventDefault(); p.close(); });
    p.addEventListener("close", () => {
      if (location.hash === "#" + p.id) history.replaceState(null, "", location.pathname + location.search);
    });
    p.addEventListener("click", (e) => { // click outside the paper to close
      if (e.target !== p) return;
      const r = p.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) p.close();
    });
  });
  addEventListener("hashchange", sync);
  sync();

  document.getElementById("copy-email").addEventListener("click", async () => {
    const done = document.getElementById("copied");
    try { await navigator.clipboard.writeText("contactkusum07@gmail.com"); done.textContent = "Copied"; }
    catch { done.textContent = "Couldn't copy. Select the address above instead."; }
  });
})();
