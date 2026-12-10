// The Allgreen documentation: English at the root, then French, German, Spanish and Italian.
import starlight from '@astrojs/starlight'
import starlightLinksValidator from 'starlight-links-validator'
import { defineConfig } from 'astro/config'

/** A sidebar group, its label in every language; folded unless `open`, the current page's group opening by itself. */
const group = (labels, directory, open = false) => ({
  label: labels.en,
  collapsed: !open,
  translations: { fr: labels.fr, de: labels.de, es: labels.es, it: labels.it },
  items: [{ autogenerate: { directory } }],
})

export default defineConfig({
  // the docs' images as AVIF rather than WebP: lighter, as sharp
  image: { service: { entrypoint: './src/avif-image-service.mjs' } },
  site: 'https://gregorybruneau.github.io',
  base: '/allgreen',
  integrations: [
    starlight({
      // a broken link between pages, or to a missing heading, fails the build
      plugins: [starlightLinksValidator()],
      routeMiddleware: './src/route-data.mjs',
      title: 'Allgreen',
      description: 'Plain-language Playwright tests for your site, without writing code.',
      logo: { light: './src/assets/logo.svg', dark: './src/assets/logo-dark.svg' },
      favicon: '/favicon.svg',
      defaultLocale: 'root',
      locales: {
        root: { label: 'English', lang: 'en' },
        fr: { label: 'Français', lang: 'fr' },
        de: { label: 'Deutsch', lang: 'de' },
        es: { label: 'Español', lang: 'es' },
        it: { label: 'Italiano', lang: 'it' },
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/gregorybruneau/allgreen' },
      ],
      editLink: { baseUrl: 'https://github.com/gregorybruneau/allgreen/edit/main/site/' },
      customCss: ['./src/styles/theme.css'],
      sidebar: [
        group(
          { en: 'Start here', fr: 'Pour commencer', de: 'Erste Schritte', es: 'Primeros pasos', it: 'Per iniziare' },
          'start',
          true,
        ),
        group(
          { en: 'Write plans', fr: 'Écrire des plans', de: 'Pläne schreiben', es: 'Escribir planes', it: 'Scrivere piani' },
          'write',
        ),
        group(
          { en: 'Run and read', fr: 'Lancer et lire', de: 'Ausführen und lesen', es: 'Ejecutar y leer', it: 'Eseguire e leggere' },
          'run',
        ),
        group(
          { en: 'AI assistant', fr: 'Assistant IA', de: 'KI-Assistent', es: 'Asistente de IA', it: 'Assistente IA' },
          'ai',
        ),
        group(
          { en: 'Security and privacy', fr: 'Sécurité et confidentialité', de: 'Sicherheit und Datenschutz', es: 'Seguridad y privacidad', it: 'Sicurezza e privacy' },
          'security',
        ),
        group(
          { en: 'Teams and delivery', fr: 'Équipes et livraison', de: 'Teams und Auslieferung', es: 'Equipos y entregas', it: 'Team e consegne' },
          'teams',
        ),
        group(
          { en: 'Reference', fr: 'Référence', de: 'Referenz', es: 'Referencia', it: 'Riferimento' },
          'reference',
        ),
        group({ en: 'Help', fr: 'Aide', de: 'Hilfe', es: 'Ayuda', it: 'Aiuto' }, 'help'),
      ],
    }),
  ],
})
