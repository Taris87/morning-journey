const NAME = "journeyprogress";

/** Tells the effects of a station or scene how far it has been scrolled (0 to 1). */
export function sendProgress(el: HTMLElement, value: number) {
  el.dispatchEvent(new CustomEvent<number>(NAME, { detail: value }));
}

export function onProgress(
  el: HTMLElement | null | undefined,
  listener: (value: number) => void,
  signal: AbortSignal,
) {
  el?.addEventListener(NAME, (event) => listener((event as CustomEvent<number>).detail), {
    signal,
  });
}
