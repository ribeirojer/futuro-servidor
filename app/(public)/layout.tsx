import { getOptionalUser } from '@/lib/auth/session'
import { PublicFooter } from '@/components/public-footer'
import { PublicHeader } from '@/components/public-header'
import styles from './layout.module.css'

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const user = await getOptionalUser()

  return (
    <div className={styles.layout}>
      <a href="#conteudo" className={styles.skipLink}>
        Pular para o conteúdo
      </a>
      <PublicHeader isAuthenticated={Boolean(user)} />
      <div id="conteudo" className={styles.content} tabIndex={-1}>
        {children}
      </div>
      <PublicFooter isAuthenticated={Boolean(user)} />
    </div>
  )
}
