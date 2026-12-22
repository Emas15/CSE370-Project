// BrandLogo.jsx = site er logo. header, login, loading e ekhanei.
// dark theme e halka letter, naile coffee background e hariye jay.
import { useTheme } from '../theme'

export default function BrandLogo({ className = '', mark = false, tone = 'auto' }) {
  const theme = useTheme()?.theme
  const dark = tone === 'dark' || (tone === 'auto' && theme === 'dark')
  const src = mark ? '/logo-mark.png' : dark ? '/logo-dark.png' : '/logo.png'
  return <img src={src} alt="devBook" className={className} />
}
