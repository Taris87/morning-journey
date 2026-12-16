const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:-";

/** Split-flap board: every letter rattles through the alphabet before it stops. */
export function startFlaps(root: HTMLElement, signal: AbortSignal) {
  const board = root.querySelector<HTMLElement>("[data-flaps]");
  if (!board) return;
  const cells = [...board.querySelectorAll<HTMLElement>("i")].map((el, index) => {
    const line = Number(el.closest<HTMLElement>("[data-line]")?.dataset.line ?? 0);
    return { el, letter: el.textContent ?? "", stop: line * 4 + (index % 24) + 8 };
  });
  let timer = 0;
  const turn = () => {
    clearInterval(timer);
    let step = 0;
    timer = window.setInterval(() => {
      step += 1;
      let open = false;
      for (const cell of cells) {
        if (step < cell.stop) {
          open = true;
          const blank = !cell.letter.trim() && step % 4 !== 0;
          cell.el.textContent = blank
            ? cell.letter
            : (GLYPHS[(step * 7 + cell.stop * 5) % GLYPHS.length] ?? "");
        } else if (cell.el.textContent !== cell.letter) cell.el.textContent = cell.letter;
      }
      if (!open) clearInterval(timer);
    }, 42);
  };
  const track = board.closest<HTMLElement>("[data-track]");
  let shown = false;
  const watch = new MutationObserver(() => {
    const live = track?.hasAttribute("data-live") ?? false;
    if (live && !shown) turn();
    shown = live;
  });
  if (track) watch.observe(track, { attributes: true, attributeFilter: ["data-live"] });
  signal.addEventListener("abort", () => {
    watch.disconnect();
    clearInterval(timer);
    for (const cell of cells) cell.el.textContent = cell.letter;
  });
}
