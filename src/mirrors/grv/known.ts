import * as G from '#grv';
import type { Known } from '../../known.ts';

const each = (...l: string[]) => Object.fromEntries(l.map(n => [n, `*-${n}`]));
export default {
  'settings of a sound': { of: G.PATCH_KEYS, known: { ...each('attack', 'decay', 'sustain', 'release', 'cutoff', 'resonance', 'drive', 'delay', 'reverb', 'level', 'envAmount', 'detune', 'sub', 'glide', 'pitch', 'kickLevel', 'kickDecay', 'clapLevel', 'clapDecay', 'hatLevel', 'hatDecay', 'openLevel', 'openDecay', 'fmRatio', 'fmIndex', 'lfoRate', 'lfoDepth', 'drift', 'driftRate', 'percLevel', 'percDecay', 'percPitch', 'shakerLevel', 'shakerDecay') } },
  'settings of the kick': { of: G.KICK_KEYS, known: { kickPunch: 'kick-pad', kickClick: 'drums-kickClick', kickRoot: 'drums-root' } },
  'settings of the mix': { of: G.MIX_KEYS, known: { sweep: 'tone', pump: 'pump', saturation: 'grit', lofi: 'lofi', air: 'air', reverbDecay: 'tail' } },
  vibes: { of: G.STYLE_IDS, on: 'vibe' }, beats: { of: G.DRUM_PRESETS, on: 'drums-beat' }, basses: { of: G.BASS_PRESETS, on: 'bass-rhythm' }, chords: { of: G.SYNTH_PRESETS, on: 'synth-rhythm' },
  parts: { of: G.INSTRUMENTS, on: 'lanes' }, drums: { of: G.DRUM_VOICES, on: 'drums-voice' }, waves: { of: G.WAVES, on: 'bass-wave' }, effects: { of: G.EFFECTS, on: 'bass-effect' },
  leads: { of: G.LEAD_STYLES, on: 'layer1-style' }, 'ways of an arp': { of: G.ARP_DIRECTIONS, on: 'layer1-arp-direction' }, moods: { of: G.MOODS, on: 'mood' }, feels: { of: G.FEELS, on: 'feel' },
  morph: { of: G.MORPH_THINGS, on: 'morph-moves' }, builds: { of: G.DROP_BUILDS, on: 'build' }, cliffs: { of: G.DROP_CLIFFS, on: 'cliff' }, winds: { of: G.DROP_WINDS, on: 'wind' },
  punches: { of: G.PUNCH_PADS.map((p: { id: string } | string) => typeof p === 'string' ? p : p.id), known: Object.fromEntries(['cut', 'filter', 'stutter', 'echo', 'wash', 'riser'].map(p => [p, 'punch'])) },
} satisfies Known;
