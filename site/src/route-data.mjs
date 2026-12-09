// Every page's share picture (og:image), in its language: `pnpm docs:og` makes them.
import { defineRouteMiddleware } from '@astrojs/starlight/route-data'

export const onRequest = defineRouteMiddleware(({ locals, site }) => {
  const { head, lang } = locals.starlightRoute
  const image = new URL(`/allgreen/og/${lang.slice(0, 2)}.png`, site).href
  head.push(
    { tag: 'meta', attrs: { property: 'og:image', content: image } },
    { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
    { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
    { tag: 'meta', attrs: { name: 'twitter:image', content: image } },
  )
})
