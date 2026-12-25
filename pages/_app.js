import 'nextra-theme-blog/style.css'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { ThemeProvider } from 'next-themes'
import { Analytics } from '@vercel/analytics/next'

import SiteHeader from '../components/site-header'
import { SITE } from '../lib/site'
import '../styles/main.css'

export default function Nextra({ Component, pageProps }) {
  const { asPath, pathname } = useRouter()
  // The site answers at more than one domain; this names the main one.
  const canonical = SITE.url + asPath.split(/[?#]/)[0].replace(/\/$/, '')

  return (
    // Same settings as nextra-theme-blog's provider, which defers to this one
    // when nested, so the header toggle and the theme share one state.
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <Head>
        {pathname !== '/404' && <link key="canonical" rel="canonical" href={canonical} />}
        {pathname !== '/404' && <meta key="og:url" property="og:url" content={canonical} />}
        <link
          rel="alternate"
          type="application/rss+xml"
          title="RSS"
          href="/feed.xml"
        />
        <link
          rel="alternate"
          type="text/markdown"
          title="Summary for AI assistants"
          href="/llms.txt"
        />
        <link
          rel="preload"
          href="/fonts/Inter-roman.latin.var.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </Head>
      <SiteHeader />
      <Component {...pageProps} />
      <Analytics />
    </ThemeProvider>
  )
}
