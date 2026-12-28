import type { ComponentProps } from 'react'
import './Button.css'

// primary: the main action of a screen; secondary: the other actions next to it.
// outline: small, for controls inside lists and cards. round: a single icon, such as plus or minus.
// link: looks like a text link. plain: no look of its own, styled by the caller's className.
type Variant = 'primary' | 'secondary' | 'outline' | 'round' | 'link' | 'plain'

type Props = Omit<ComponentProps<'button'>, 'type'> & {
  variant?: Variant
}

export function Button({ variant = 'primary', className, ...props }: Props) {
  const classes = ['button', `button--${variant}`, className].filter(Boolean).join(' ')
  return <button {...props} type="button" className={classes} />
}
