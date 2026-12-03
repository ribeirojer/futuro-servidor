import Image from 'next/image'
import Link from 'next/link'
import { brand } from '@/lib/brand'
import styles from './public-footer.module.css'

export type PublicFooterProps = {
  isAuthenticated: boolean
}

export function PublicFooter({ isAuthenticated }: PublicFooterProps) {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <Link href="/" className={styles.logo} aria-label="Futuro Servidor — início">
            <Image
              src="/brand/logo-compact-dark.svg"
              alt="Futuro Servidor"
              width={184}
              height={30}
            />
          </Link>
          <p>
            Preparação para concursos públicos com método, conteúdo sério e uma comunidade que
            leva o serviço público a sério.
          </p>
          <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>
        </div>

        <div className={styles.columns}>
          <div className={styles.column}>
            <strong>Estudar</strong>
            <Link href="/catalogo">Preparatórios</Link>
            <Link href="/concursos">Concursos</Link>
            <Link href="/blog">Conhecimento</Link>
            <Link href="/#por-dentro">Por dentro</Link>
            <Link href="/checklist-edital">Checklist do edital</Link>
            <Link href="/#como-funciona">Como funciona</Link>
            <Link href="/#a-cadeira">A cadeira</Link>
            <Link href="/faq">Dúvidas</Link>
          </div>
          <div className={styles.column}>
            <strong>Institucional</strong>
            <Link href="/sobre">Sobre</Link>
            <Link href="/depoimentos">Depoimentos</Link>
            <Link href="/como-produzimos">Como produzimos</Link>
            <Link href="/ajuda">Ajuda</Link>
            <Link href="/contato">Contato</Link>
            <Link href="/termos">Termos de uso</Link>
            <Link href="/privacidade">Privacidade</Link>
          </div>
          <div className={styles.column}>
            <strong>Acesso</strong>
            {isAuthenticated ? (
              <>
                <Link href="/app">Minha área</Link>
                <Link href="/app/perfil">Meu perfil</Link>
              </>
            ) : (
              <>
                <Link href="/entrar">Entrar</Link>
                <Link href="/criar-conta">Criar conta</Link>
              </>
            )}
          </div>
        </div>
      </div>
      <div className={styles.bottom}>
        <span>© {new Date().getFullYear()} Futuro Servidor. Escola de concursos.</span>
        <span>Feito para quem vai servir.</span>
      </div>
    </footer>
  )
}
