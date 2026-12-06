import Head from 'next/head'
import Link from '../components/Link'
import styles from '../styles/Home.module.css'

const SITE_URL = 'https://www.mattshwery.com/'
const PAGE_TITLE = 'Matt Shwery – Software Engineering, JavaScript and design'
const PAGE_DESCRIPTION =
  'Matt Shwery is a full-stack software engineer focused on software engineering, JavaScript, and design.'

export default function Home() {
  return (
    <div className={styles.container}>
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <link rel="canonical" href={SITE_URL} />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={SITE_URL} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:site" content="@mshwery" />
        <meta name="twitter:creator" content="@mshwery" />
        <meta name="twitter:title" content={PAGE_TITLE} />
        <meta name="twitter:description" content={PAGE_DESCRIPTION} />
      </Head>

      <main className={styles.main}>
        <h1 className={styles.title}>
          Hi! I&apos;m Matt Shwery, a full-stack software engineer.
        </h1>

        <div className={styles.links}>
          <Link className={styles.link} href="https://github.com/mshwery">GitHub</Link>
          <Link className={styles.link} href="https://twitter.com/mshwery">Twitter</Link>
          <Link className={styles.link} href="https://www.linkedin.com/in/mshwery/">LinkedIn</Link>
          <Link className={styles.link} href="/brew-ratio">Brew Ratio</Link>
          <Link className={styles.link} href="https://www.getminimalist.com/">Minimalist</Link>
          <Link className={styles.link} href="https://getkoala.com/">Koala</Link>
        </div>
      </main>
    </div>
  )
}
