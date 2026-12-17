/** The hall is dark until someone clicks, presses a key on the switch or starts to scroll. */
export function startLights(root: HTMLElement, signal: AbortSignal) {
  const hall = root.querySelector<HTMLElement>("[data-hall]");
  if (!hall) return;
  const on = () => {
    if (hall.dataset.state) return;
    hall.dataset.state = "lit";
    hall.dispatchEvent(new Event("journeystate", { bubbles: true }));
  };
  hall.querySelector("[data-switch]")?.addEventListener("click", on, { signal });
  if (scrollY > 8) on();
  else addEventListener("scroll", () => scrollY > 8 && on(), { passive: true, signal });
}
