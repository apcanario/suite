// How each app shows itself in the switch of apps and beside its name: a sign, a colour and what it is for. The sign is one line on a field of 24 x 24.
// The colours stand 3 to 1 on the fields of the dark look and of the light one (faces.test.ts), and never say anything alone: the name stands beside them.
export interface Face { /** What a person uses it for. */ for: string; dark: string; light: string; /** The path of its sign. */ sign: string }
export const FACES: Record<string, Face> = {
  // a radar: two rings and the needle, which ends inside the outer one
  rdr: { for: 'Music: rings', dark: '#4fd1b5', light: '#0b6e5c', sign: 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M16.5 12a4.5 4.5 0 1 1-9 0a4.5 4.5 0 1 1 9 0M12 12L18.1 5.9' },
  // beats: columns of steps
  grv: { for: 'Music: beats', dark: '#f4a261', light: '#a04a08', sign: 'M3.5 20.5v-6h3v6zM10.5 20.5v-12h3v12zM17.5 20.5v-17h3v17zM3.5 11h3M10.5 5h3' },
  // a place to listen to: an ear cup and the sound that comes in
  esc: { for: 'Music: calm', dark: '#7fb2ff', light: '#1f5cb8', sign: 'M3.5 13v-1a8.5 8.5 0 0 1 17 0v1M3.5 13h4v7h-4zM16.5 13h4v7h-4z' },
  // a poster: a sheet with a form and two lines
  rstr: { for: 'Design', dark: '#f27fb2', light: '#b02468', sign: 'M5 2.5h14v19H5zM15.5 8.5a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0M8.5 15.5h7M8.5 18.5h4' },
  // a letter on its line
  fnt: { for: 'Fonts', dark: '#e9c46a', light: '#765c00', sign: 'M4.5 18L11 3.5h2L19.5 18M7 13h10M2.5 21.5h19' },
  // a film: a frame that plays
  vdo: { for: 'Video', dark: '#b797f5', light: '#6a3fc0', sign: 'M3 4.5h18v15H3zM10 8.5v7l6-3.5z' },
};
