import aileronRegular from './aileron-regular-webfont.woff?inline'
import aileronBold from './aileron-bold-webfont.woff?inline'
import abhayaBold from './abhaya-libre-bold.woff2?inline'

export function registerFonts() {
  const fonts = [
    new FontFace('Conductor Aileron', `url(${aileronRegular})`, { weight: '400', display: 'swap' }),
    new FontFace('Conductor Aileron', `url(${aileronBold})`, { weight: '700', display: 'swap' }),
    new FontFace('Conductor Abhaya Libre', `url(${abhayaBold})`, {
      weight: '700',
      display: 'swap',
    }),
  ]

  for (const font of fonts) document.fonts.add(font)
}
