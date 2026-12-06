import * as React from 'react'
import classnames from 'clsx'
import styles from './Card.module.css'

interface Props {
  className?: string
  children?: React.ReactNode
}

const Card: React.FC<Props> = ({ children, className }) => {
  return (
    <div className={classnames(className, styles.card)}>
      {children}
    </div>
  )
}

export default Card
