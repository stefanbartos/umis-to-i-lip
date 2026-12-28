// Picks the word form for a count, using the browser's own plural rules.
// Forms are named as in Intl.PluralRules: English has `one` and `other`,
// Slovak and Czech also have `few` (2–4).
export function pluralFor(language) {
  const rules = new Intl.PluralRules(language)
  return (n, forms) => forms[rules.select(Math.abs(n))] ?? forms.other
}
