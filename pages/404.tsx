import Head from 'next/head'
import NextLink from 'next/link'
import styles from '../styles/NotFound.module.css'

export default function NotFound() {
  return (
    <div className={styles.page}>
      <Head>
        <title>Page not found – Matt Shwery</title>
        <meta
          name="description"
          content="The page you were looking for could not be found."
        />
        <meta name="robots" content="noindex" />
      </Head>

      <main className={styles.main}>
        <p className={styles.code}>404</p>
        <h1 className={styles.title}>Page not found.</h1>
        <p className={styles.description}>
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <div className={styles.links}>
          <NextLink href="/" className={styles.link}>
            Back home
          </NextLink>
        </div>
      </main>
    </div>
  )
}
