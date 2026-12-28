// Makes this file extend React's types instead of replacing them.
// oxlint-disable-next-line import/no-unassigned-import
import 'react'

// Lets `style` set CSS variables, e.g. style={{ '--cents': 12 }}.
declare module 'react' {
  interface CSSProperties {
    [variable: `--${string}`]: string | number | undefined
  }
}
