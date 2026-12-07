import Document, { Html, Head, Main, NextScript } from 'next/document'

const CRITICAL_THEME_CSS =
  ':root{color-scheme:light dark}html{scrollbar-gutter:stable}html,body{margin:0;padding:0;background-color:#faf8f3;color:#1c1b1a}@media (prefers-color-scheme:dark){html,body{background-color:#161514;color:#ede8df}}'

class MyDocument extends Document {
  render() {
    return (
      <Html lang="en">
        <Head>
          <meta name="color-scheme" content="light dark" />
          <style dangerouslySetInnerHTML={{ __html: CRITICAL_THEME_CSS }} />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}

export default MyDocument
