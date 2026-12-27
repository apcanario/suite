// The words of the wrapper. Each is a draft: docs/words.md lists them, made by `node tools/words.mjs`. The words of an app stand in its mirror.
import { NAME, SHORT } from './names.ts';
export { NAME, SHORT };
export const W = {
  simple: 'Simple', advanced: 'Advanced', mode: 'Simple or Advanced', sections: 'Sections', tabs: 'Groups', words: 'What the strip sets', views: 'View',
  export: 'Export', undo: 'Undo', keep: 'Keep', lock: 'Lock', locked: 'Locked', play: 'Play', stop: 'Stop', stopped: (n: string) => `${n} has stopped`, back: 'Back', close: 'Close', done: 'Done', auto: 'Auto', full: 'Full', whole: 'The whole screen', controls: 'Show the controls',
  open: (n: string) => `Open ${n}`, later: 'Later', sendTo: 'Send to', file: 'File', share: 'Share', save: 'Save', saveAll: (n: number) => `Save ${n} files`, openIn: (n: string) => `Use in ${n}`, making: 'Making', cancel: 'Cancel', toGo: (n: number, s: number) => `Making ${n} %, ${s} s to go`, on: 'On', off: 'Off',
  kept: 'Kept', already: 'It is kept already', opened: 'Kept one opened. Undo goes back', gone: 'Deleted. Undo brings it back', remove: 'Delete this one', nothingKept: 'Nothing is kept yet', keptFull: 'Kept is full: delete one first',
  noUndo: 'Nothing to undo', copied: 'Copied', noCopy: 'The phone did not copy it', wrong: 'That did not work', noPicture: 'The picture did not come', saved: (n: string) => `Saved: ${n}`, ready: 'Ready. Tap Share again', noShare: 'This browser does not share files. Use Save', hold: 'No file came? Hold the picture to save it',
  start: 'Where do you want to start today?', first: 'Home', apps: 'Apps', look: 'Mode', versions: 'Versions', dark: 'Dark', light: 'Light', hand: 'Side of the strip', right: 'Strip on the right', left: 'Strip on the left', only: (n: string) => `Only for ${n}`, fresh: 'Start again', freshDone: 'A new start. Undo goes back',
  lockIt: (n: string) => `Lock ${n}`, isLocked: (n: string) => `${n} locked`, lockFor: (n: string) => `Lock is for ${n}`, and: 'and', sets: (n: string) => `Lock: Shuffle keeps ${n}`, nothing: 'Nothing here for this one', notNow: (n: number) => `${n} more that this one does not use`, zoom: 'Pinch or tap twice to come nearer', alone: 'Tap the picture to come back', home: `Back to ${NAME}`, from: (what: string, app: string) => `${what} from ${app} is in use`,
};
