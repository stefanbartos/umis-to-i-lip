import type { Messages } from './en.tsx'

// Slovak has three forms: 1 tón, 2–4 tóny, 5 and more (and 0) tónov.
const plural = (n: number, one: string, few: string, many: string) => {
  const count = Math.abs(n)
  if (count === 1) return one
  return count >= 2 && count <= 4 ? few : many
}
const semitones = (n: number) => `${n} ${plural(n, 'poltón', 'poltóny', 'poltónov')}`

export const sk: Messages = {
  nav: {
    label: 'Sekcie',
    warmup: 'Rozcvička',
    range: 'Rozsah',
    intonation: 'Intonácia',
    songs: 'Piesne',
    tuner: 'Ladička',
    settings: 'Nastavenia',
  },
  common: {
    start: 'Začať',
    stop: 'Zastaviť',
    measureRange: 'Zmerať môj rozsah',
  },
  pitch: {
    inTune: 'Čisto',
    flat: 'Nízko',
    sharp: 'Vysoko',
    cents: (n) => `${n} ${plural(n, 'cent', 'centy', 'centov')}`,
  },
  microphone: {
    blocked:
      'Prístup k mikrofónu je zablokovaný. Povoľ ho v nastaveniach stránky v prehliadači a skús to znova.',
    notFound: 'Nenašiel sa žiadny mikrofón. Pripoj ho a skús to znova.',
    busy: 'Mikrofón práve používa iná aplikácia.',
    failed: 'Mikrofón sa nepodarilo spustiť.',
  },
  tuner: {
    intro: 'Stlač Začať, povoľ mikrofón a zaspievaj tón.',
    singNote: 'Zaspievaj tón',
  },
  range: {
    yours: 'Tvoj rozsah',
    semitones,
    intro: 'Najprv zistíme tvoj rozsah. Všetko ostatné (rozcvička, intonácia) z neho vychádza.',
    measureAgain: 'Zmerať znova',
    slideDown: (
      <>
        Pomaly skĺzni na svoj <strong>najnižší</strong> tón a podrž ho.
      </>
    ),
    slideUp: (
      <>
        Potom vystúpaj na svoj <strong>najvyšší</strong> tón a podrž ho.
      </>
    ),
    counted: 'Držíš – započítané',
    holdHint: 'Tón sa započíta, keď ho chvíľu podržíš.',
    lowest: 'Najnižší',
    highest: 'Najvyšší',
    save: 'Uložiť',
    cancel: 'Zrušiť',
  },
  intonation: {
    needsRange: 'Tréning intonácie používa tóny z tvojho rozsahu. Najprv si ho zmeraj.',
    difficulty: 'Obťažnosť',
    levels: { easy: 'Ľahká', medium: 'Stredná', hard: 'Ťažká', expert: 'Expert' },
    levelDetail: (notes, cents) =>
      `${notes} ${plural(notes, 'tón', 'tóny', 'tónov')}, ±${cents} ${plural(cents, 'cent', 'centy', 'centov')}`,
    keepPlaying: 'Nechať tón znieť, kým spievam',
    droneHint:
      'Tón znie, kým ho nezastavíš. Použi káblové slúchadlá: pri reproduktoroch mikrofón počuje tón namiesto teba.',
    hint: 'Počúvaj, potom tóny zopakuj a každý chvíľu podrž. Použi káblové slúchadlá alebo reproduktory: Bluetooth pridáva oneskorenie.',
    listen: 'Počúvaj…',
    singBack: 'Zopakuj to – neponáhľaj sa a potom stlač Hotovo',
    score: (inTune, total) => `Čisto: ${inTune} z ${total}`,
    notSung: 'Nezaspievané',
    next: 'Ďalej',
    tryAgain: 'Skúsiť znova',
    done: 'Hotovo',
    playAgain: 'Prehrať znova',
    changeLevel: 'Zmeniť obťažnosť',
    singAlong: (note) => `Spievaj spolu s tónom: ${note}`,
    nextNote: 'Ďalší tón',
    sing: 'Spievaj…',
    tooLow: 'príliš nízko',
    tooHigh: 'príliš vysoko',
    traceLabel: 'Tvoj hlas v čase, cieľové tóny sú vyznačené ako pásy',
  },
  warmup: {
    needsRange: 'Rozcvička prechádza tvojím rozsahom. Najprv si ho zmeraj.',
    exercises: { 'lip-roll': 'Lip roll', humming: 'Brumendo' },
    directions: { up: 'Hore', down: 'Dole', 'up-down': 'Hore a dole' },
    noVoice:
      'V tomto prehliadači sa nenašiel slovenský hlas, takže hlasové pokyny môžu znieť zvláštne. V systéme macOS ho pridáš v časti Nastavenia systému → Prístupnosť → Predčítaný obsah.',
    title: 'Tvoja rozcvička',
    directionFor: (exercise) => `Smer cvičenia ${exercise}`,
    moveUp: (exercise) => `Posunúť vyššie: ${exercise}`,
    moveDown: (exercise) => `Posunúť nižšie: ${exercise}`,
    remove: (exercise) => `Odstrániť: ${exercise}`,
    exerciseToAdd: 'Cvičenie na pridanie',
    addExercise: 'Pridať cvičenie',
    done: 'Rozcvička je hotová',
    startingNote: 'Začiatočný tón',
    counts: (step, steps, exercise, exercises) =>
      `Krok ${step} z ${steps} · Cvičenie ${exercise} z ${exercises}`,
    paused: 'Pozastavené',
    getReady: 'Priprav sa…',
    singAlong: 'Spievaj',
    next: (exercise) => `Nasleduje: ${exercise}`,
    again: 'Znova',
    edit: 'Upraviť rozcvičku',
    resume: 'Pokračovať',
    pause: 'Pozastaviť',
    nextExercise: 'Ďalšie cvičenie',
  },
  speech: {
    exercises: { 'lip-roll': 'Lip roll', humming: 'Brumendo' },
    directions: { up: 'smerom hore', down: 'smerom dole', 'up-down': 'hore a dole' },
    done: 'Rozcvička je hotová. Výborne!',
  },
  songs: {
    noLyricsYet: 'Zatiaľ bez textu',
    allSongs: 'Všetky piesne',
    transpose: 'Transpozícia',
    transposeDown: 'Transponovať o poltón nižšie',
    transposeUp: 'Transponovať o poltón vyššie',
    originalKey: 'Pôvodná tónina',
    transposedBy: (n) => (n > 0 ? '+' : '') + semitones(n),
    reset: 'Obnoviť',
  },
  settings: {
    language: 'Jazyk',
    noteNames: 'Názvy tónov',
    notations: { scientific: 'Medzinárodné', helmholtz: 'Slovenské / české' },
    notationHint: (middleC, example) => `Stredné C = ${middleC} · napr. ${example}`,
  },
}
