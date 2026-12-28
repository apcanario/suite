/** The size of a text that is drawn, in px of the page: on a desktop none is under 14. Below 900 px it is as it was. */
export const least = (px: number) => (globalThis.innerWidth ?? 0) >= 900 ? Math.max(14, px) : px;
