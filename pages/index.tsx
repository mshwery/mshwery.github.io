import Head from 'next/head'
import NextLink from 'next/link'
import styles from '../styles/Home.module.css'

interface WorkItem {
  company: string
  role: string
  period: string
}

interface ProjectItem {
  name: string
  description: string
  href: string
  external: boolean
}

interface SocialLink {
  label: string
  href: string
}

const SITE_URL = 'https://www.mattshwery.com/'
const PAGE_TITLE = 'Matt Shwery'
const PAGE_DESCRIPTION =
  'Software engineer and product builder in San Francisco. I care about simple software, thoughtful interfaces, and tools that stay out of the way. Currently at SpaceXSI, by way of Cursor and Koala.'
const OG_IMAGE = 'https://www.mattshwery.com/og-image.png'

const SPACEXSI_URL = 'https://spacexsi.com/'

const WORK: readonly WorkItem[] = [
  {
    company: 'SpaceXSI',
    role: 'Principal Engineer',
    period: '2026–Present',
  },
  {
    company: 'Cursor',
    role: 'Software Engineer',
    period: '2025–2026',
  },
  {
    company: 'Koala',
    role: 'Co-founder (acquired by Cursor)',
    period: '2022–2025',
  },
  {
    company: 'Segment',
    role: 'Senior Principal Engineer',
    period: '2018–2022',
  },
]

const PROJECTS: readonly ProjectItem[] = [
  {
    name: 'Brew Ratio',
    description: 'Coffee-to-water ratio calculator',
    href: '/brew-ratio',
    external: false,
  },
  {
    name: 'Minimalist',
    description: 'Simple shareable to-dos, built eons ago',
    href: 'https://www.getminimalist.com/',
    external: true,
  },
]

const SOCIAL_LINKS: readonly SocialLink[] = [
  { label: 'GitHub', href: 'https://github.com/mshwery' },
  { label: 'X (Twitter)', href: 'https://x.com/mshwery' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mshwery' },
]

function ProjectArrow({ external }: { external: boolean }) {
  return (
    <span
      className={`${styles.projectArrow} ${
        external ? styles.projectArrowExternal : styles.projectArrowInternal
      }`}
      aria-hidden="true"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={styles.projectArrowIcon}
      >
        {external ? (
          <>
            <path d="M4 10.5L11 3.5" />
            <path d="M6 3.5H11V8.5" />
          </>
        ) : (
          <>
            <path d="M2.5 7H11.5" />
            <path d="M8 3.5L11.5 7L8 10.5" />
          </>
        )}
      </svg>
    </span>
  )
}

export default function Home() {
  return (
    <div className={styles.page}>
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <link rel="canonical" href={SITE_URL} />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:image" content={OG_IMAGE} key="og:image" />
        <meta property="og:image:width" content="1200" key="og:image:width" />
        <meta property="og:image:height" content="630" key="og:image:height" />
        <meta
          property="og:image:alt"
          content="Matt Shwery — Software engineer and product builder in San Francisco"
        />
        <meta
          name="twitter:card"
          content="summary_large_image"
          key="twitter:card"
        />
        <meta name="twitter:site" content="@mshwery" />
        <meta name="twitter:creator" content="@mshwery" />
        <meta name="twitter:title" content={PAGE_TITLE} />
        <meta name="twitter:description" content={PAGE_DESCRIPTION} />
        <meta name="twitter:image" content={OG_IMAGE} key="twitter:image" />
      </Head>

      <main className={styles.main}>
        <header>
          <h1 className={styles.name}>Matt Shwery</h1>
          <p className={styles.bio}>
            Software engineer and product builder in San Francisco. I care about
            simple software, thoughtful interfaces, and tools that stay out of
            the way. Currently at{' '}
            <a
              href={SPACEXSI_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.inlineLink}
            >
              SpaceXSI
            </a>
            , by way of Cursor and Koala.
          </p>
        </header>

        <section className={styles.section} aria-labelledby="work-heading">
          <h2 id="work-heading" className={styles.sectionLabel}>
            Work
          </h2>
          <ul className={styles.rowList}>
            {WORK.map((item) => (
              <li key={item.company} className={styles.workRow}>
                <span className={styles.rowLeft}>
                  <span className={styles.rowTitle}>{item.company}</span>
                  <span className={styles.rowDesc}>{item.role}</span>
                </span>
                <span className={styles.rowMeta}>{item.period}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="projects-heading">
          <h2 id="projects-heading" className={styles.sectionLabel}>
            Projects
          </h2>
          <ul className={styles.rowList}>
            {PROJECTS.map((project) => (
              <li key={project.name} className={styles.projectRow}>
                <span className={styles.rowLeft}>
                  {project.external ? (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.projectLink}
                    >
                      {project.name}
                    </a>
                  ) : (
                    <NextLink href={project.href} className={styles.projectLink}>
                      {project.name}
                    </NextLink>
                  )}
                  <span className={styles.rowDesc}>{project.description}</span>
                </span>
                <ProjectArrow external={project.external} />
              </li>
            ))}
          </ul>
        </section>

        <footer className={styles.footer} aria-label="Links">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.footerLink}
            >
              {link.label}
            </a>
          ))}
        </footer>
      </main>
    </div>
  )
}
