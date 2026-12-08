// Astro's sharp service, with AVIF instead of WebP as the default output: the docs' screenshots weigh about a
// third less, as sharp (text included) at the same reading. A format asked for explicitly is kept.
import sharp from 'astro/assets/services/sharp'

export default {
  ...sharp,
  validateOptions(options, config) {
    const asked = options.format
    const valid = sharp.validateOptions(options, config)
    if (!asked && valid.format === 'webp') valid.format = 'avif'
    return valid
  },
}
