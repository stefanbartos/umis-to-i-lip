import type { Messages } from './en.tsx'

// Czech has three forms: 1 tón, 2–4 tóny, 5 and more (and 0) tónů.
const plural = (n: number, one: string, few: string, many: string) => {
  const count = Math.abs(n)
  if (count === 1) return one
  return count >= 2 && count <= 4 ? few : many
}
const semitones = (n: number) => `${n} ${plural(n, 'půltón', 'půltóny', 'půltónů')}`

export const cs: Messages = {
  nav: {
    label: 'Sekce',
    warmup: 'Rozezpívání',
    range: 'Rozsah',
    intonation: 'Intonace',
    songs: 'Písně',
    tuner: 'Ladička',
    settings: 'Nastavení',
  },
  common: {
    start: 'Začít',
    stop: 'Zastavit',
    measureRange: 'Změřit můj rozsah',
  },
  pitch: {
    inTune: 'Čistě',
    flat: 'Nízko',
    sharp: 'Vysoko',
    cents: (n) => `${n} ${plural(n, 'cent', 'centy', 'centů')}`,
  },
  microphone: {
    blocked:
      'Přístup k mikrofonu je zablokovaný. Povol ho v nastavení stránky v prohlížeči a zkus to znovu.',
    notFound: 'Nenašel se žádný mikrofon. Připoj ho a zkus to znovu.',
    busy: 'Mikrofon právě používá jiná aplikace.',
    failed: 'Mikrofon se nepodařilo spustit.',
  },
  tuner: {
    intro: 'Stiskni Začít, povol mikrofon a zazpívej tón.',
    singNote: 'Zazpívej tón',
  },
  range: {
    yours: 'Tvůj rozsah',
    semitones,
    intro: 'Nejdřív zjistíme tvůj rozsah. Všechno ostatní (rozezpívání, intonace) z něj vychází.',
    measureAgain: 'Změřit znovu',
    slideDown: (
      <>
        Pomalu sjeď na svůj <strong>nejnižší</strong> tón a podrž ho.
      </>
    ),
    slideUp: (
      <>
        Potom vyjeď na svůj <strong>nejvyšší</strong> tón a podrž ho.
      </>
    ),
    counted: 'Držíš – započítáno',
    holdHint: 'Tón se započítá, když ho chvíli podržíš.',
    lowest: 'Nejnižší',
    highest: 'Nejvyšší',
    save: 'Uložit',
    cancel: 'Zrušit',
  },
  intonation: {
    needsRange: 'Trénink intonace používá tóny z tvého rozsahu. Nejdřív si ho změř.',
    difficulty: 'Obtížnost',
    levels: { easy: 'Lehká', medium: 'Střední', hard: 'Těžká', expert: 'Expert' },
    levelDetail: (notes, cents) =>
      `${notes} ${plural(notes, 'tón', 'tóny', 'tónů')}, ±${cents} ${plural(cents, 'cent', 'centy', 'centů')}`,
    keepPlaying: 'Nechat tón znít, zatímco zpívám',
    droneHint:
      'Tón zní, dokud ho nezastavíš. Použij kabelová sluchátka: s reproduktory mikrofon slyší tón místo tebe.',
    hint: 'Poslouchej, potom tóny zopakuj a každý chvíli podrž. Použij kabelová sluchátka nebo reproduktory: Bluetooth přidává zpoždění.',
    listen: 'Poslouchej…',
    singBack: 'Zopakuj to – nespěchej a potom stiskni Hotovo',
    score: (inTune, total) => `Čistě: ${inTune} z ${total}`,
    notSung: 'Nezazpíváno',
    next: 'Další',
    tryAgain: 'Zkusit znovu',
    done: 'Hotovo',
    playAgain: 'Přehrát znovu',
    changeLevel: 'Změnit obtížnost',
    singAlong: (note) => `Zpívej spolu s tónem: ${note}`,
    nextNote: 'Další tón',
    sing: 'Zpívej…',
    tooLow: 'příliš nízko',
    tooHigh: 'příliš vysoko',
    traceLabel: 'Tvůj hlas v čase, cílové tóny jsou vyznačené jako pásy',
  },
  warmup: {
    needsRange: 'Rozezpívání prochází tvým rozsahem. Nejdřív si ho změř.',
    exercises: { 'lip-roll': 'Lip roll', humming: 'Brumendo' },
    directions: { up: 'Nahoru', down: 'Dolů', 'up-down': 'Nahoru a dolů' },
    noVoice:
      'V tomto prohlížeči se nenašel český hlas, takže hlasové pokyny můžou znít zvláštně. V systému macOS ho přidáš v části Nastavení systému → Zpřístupnění → Mluvený obsah.',
    title: 'Tvoje rozezpívání',
    directionFor: (exercise) => `Směr cvičení ${exercise}`,
    moveUp: (exercise) => `Posunout výš: ${exercise}`,
    moveDown: (exercise) => `Posunout níž: ${exercise}`,
    remove: (exercise) => `Odebrat: ${exercise}`,
    exerciseToAdd: 'Cvičení k přidání',
    addExercise: 'Přidat cvičení',
    done: 'Rozezpívání je hotové',
    startingNote: 'Počáteční tón',
    counts: (step, steps, exercise, exercises) =>
      `Krok ${step} z ${steps} · Cvičení ${exercise} z ${exercises}`,
    paused: 'Pozastaveno',
    getReady: 'Připrav se…',
    singAlong: 'Zpívej',
    next: (exercise) => `Následuje: ${exercise}`,
    again: 'Znovu',
    edit: 'Upravit rozezpívání',
    resume: 'Pokračovat',
    pause: 'Pozastavit',
    nextExercise: 'Další cvičení',
  },
  speech: {
    exercises: { 'lip-roll': 'Lip roll', humming: 'Brumendo' },
    directions: { up: 'směrem nahoru', down: 'směrem dolů', 'up-down': 'nahoru a dolů' },
    done: 'Rozezpívání je hotové. Výborně!',
  },
  songs: {
    noLyricsYet: 'Zatím bez textu',
    allSongs: 'Všechny písně',
    transpose: 'Transpozice',
    transposeDown: 'Transponovat o půltón níž',
    transposeUp: 'Transponovat o půltón výš',
    originalKey: 'Původní tónina',
    transposedBy: (n) => (n > 0 ? '+' : '') + semitones(n),
    reset: 'Obnovit',
  },
  settings: {
    language: 'Jazyk',
    noteNames: 'Názvy tónů',
    notations: { scientific: 'Mezinárodní', helmholtz: 'České / slovenské' },
    notationHint: (middleC, example) => `Jednočárkované C = ${middleC} · např. ${example}`,
  },
}
