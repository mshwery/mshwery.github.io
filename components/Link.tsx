import * as React from 'react'
import RouterLink from 'next/link'
import classnames from 'clsx'
import styles from './Link.module.css'

type Props = React.ComponentProps<typeof RouterLink>

const Link: React.FC<Props> = ({ children, className, ...props }) => {
  return (
    <RouterLink {...props} className={classnames(styles.link, className)}>
      {children}
    </RouterLink>
  )
}

export default Link
