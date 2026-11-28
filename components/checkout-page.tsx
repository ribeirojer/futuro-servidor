'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock3, Copy, CreditCard, LockKeyhole, ShieldCheck, Smartphone, Sparkles, Zap } from 'lucide-react'

type Course = { title: string; role: string; board: string; price: string; installment: string; category: string }

function parsePrice(value: string) {
  return Number(value.replace('R$ ', '').replaceAll('.', '').replace(',', '.'))
}
function money(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

const qrCells = Array.from({ length: 29 * 29 }, (_, index) => {
  const row = Math.floor(index / 29)
  const col = index % 29
  const inFinder = (r: number, c: number) => {
    const x = row - r
    const y = col - c
    return x >= 0 && x < 7 && y >= 0 && y < 7 && (x === 0 || x === 6 || y === 0 || y === 6 || (x >= 2 && x <= 4 && y >= 2 && y <= 4))
  }
  const finder = inFinder(1, 1) || inFinder(1, 21) || inFinder(21, 1)
  const reserved = (row < 9 && col < 9) || (row < 9 && col > 19) || (row > 19 && col < 9)
  return finder || (!reserved && ((row * 17 + col * 31 + row * col * 7) % 11 < 5 || (row + col) % 13 === 0))
})

function MockQrCode() {
  return <svg className="checkout-qr" viewBox="0 0 29 29" role="img" aria-label="QR Code Pix de demonstração" shapeRendering="crispEdges"><rect width="29" height="29" fill="white"/>{qrCells.map((active, index) => active && <rect key={index} x={index % 29} y={Math.floor(index / 29)} width="1" height="1" fill="#102039"/>)}</svg>
}

export function CheckoutPage({ course, onBack, onAccess }: { course: Course; onBack: () => void; onAccess: () => void }) {
  const [method, setMethod] = useState<'pix' | 'card'>('pix')
  const [pixReady, setPixReady] = useState(false)
  const [approved, setApproved] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(899)
  const [copied, setCopied] = useState(false)
  const [coupon, setCoupon] = useState('')
  const [couponApplied, setCouponApplied] = useState(false)
  const [couponMessage, setCouponMessage] = useState('')
  const [cardMessage, setCardMessage] = useState('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [cpf, setCpf] = useState('')
  const [phone, setPhone] = useState('')

  useEffect(() => {
    if (!pixReady || approved || secondsLeft <= 0) return
    const timer = window.setInterval(() => setSecondsLeft(current => Math.max(0, current - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [pixReady, approved, secondsLeft])

  const original = parsePrice(course.price) / 0.9
  const pixDiscount = parsePrice(course.price) * 0.1
  const couponDiscount = couponApplied ? parsePrice(course.price) * 0.05 : 0
  const total = useMemo(() => parsePrice(course.price) - couponDiscount, [course.price, couponDiscount])
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const seconds = String(secondsLeft % 60).padStart(2, '0')

  async function copyPix() {
    try {
      await navigator.clipboard.writeText('00020126580014BR.GOV.BCB.PIX0136futuroservidor.checkout.demo.2026.0001')
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  function applyCoupon() {
    if (coupon.trim().toLocaleUpperCase('pt-BR') === 'FUTURO5') {
      setCouponApplied(true)
      setCouponMessage('Cupom aplicado: 5% extra de desconto.')
    } else {
      setCouponApplied(false)
      setCouponMessage('Cupom não encontrado. Confira o código e tente novamente.')
    }
  }

  if (approved) return <main className="checkout-success-wrap">
    <section className="checkout-success" aria-labelledby="success-title">
      <div className="checkout-success-mark"><Check size={34}/></div>
      <span className="checkout-eyebrow">MATRÍCULA CONFIRMADA</span>
      <h1 id="success-title">Sua próxima conquista começa agora.</h1>
      <p>Pagamento aprovado para <strong>{course.title}</strong>. O acesso ao seu pacote já está liberado.</p>
      <div className="checkout-order"><div><span>NÚMERO DO PEDIDO</span><strong>#FS-{orderNumber}</strong></div><div><span>RESUMO</span><strong>{course.title} · Pix</strong></div><div><span>TOTAL PAGO</span><strong>{money(total)}</strong></div><div><span>ACESSO</span><strong>Imediato · 12 meses</strong></div></div>
      <button className="checkout-primary checkout-access" onClick={onAccess}>Acessar Minha Sala de Estudos Agora <ArrowRight size={17}/></button>
      <span className="checkout-receipt"><CheckCircle2 size={14}/> Recibo e instruções de acesso enviados para {email || 'seu e-mail'}</span>
    </section>
  </main>

  return <main className="checkout-page">
    <div className="checkout-topline"><button className="checkout-back" onClick={onBack}><ArrowLeft size={15}/> Voltar ao Catálogo</button><div><LockKeyhole size={14}/> Checkout Seguro</div></div>
    <div className="checkout-heading"><span className="checkout-eyebrow">SUA APROVAÇÃO MAIS PERTO</span><h1>Checkout Transparente</h1><p>Finalize sua matrícula e comece a estudar hoje.</p></div>
    <div className="checkout-layout">
      <section className="checkout-form-column" aria-label="Dados e pagamento">
        <section className="checkout-panel">
          <div className="checkout-step-heading"><span className="checkout-step-number">01</span><div><h2>Dados do Aluno</h2><p>Usaremos estes dados para liberar seu acesso.</p></div></div>
          <div className="checkout-fields">
            <label className="checkout-field checkout-field-wide">Nome Completo<input autoComplete="name" placeholder="Como aparece no seu documento" value={fullName} onChange={event => setFullName(event.target.value)}/></label>
            <label className="checkout-field checkout-field-wide">E-mail <span>(onde você receberá o acesso)</span><input type="email" autoComplete="email" placeholder="voce@email.com.br" value={email} onChange={event => setEmail(event.target.value)}/></label>
            <label className="checkout-field">CPF<input inputMode="numeric" autoComplete="off" placeholder="000.000.000-00" maxLength={14} value={cpf} onChange={event => { const digits = event.target.value.replace(/\D/g, '').slice(0, 11); setCpf(digits.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2')) }}/></label>
            <label className="checkout-field">WhatsApp<input type="tel" autoComplete="tel" placeholder="(11) 99999-9999" value={phone} onChange={event => setPhone(event.target.value)}/></label>
          </div>
        </section>

        <section className="checkout-panel checkout-payment-panel">
          <div className="checkout-step-heading"><span className="checkout-step-number">02</span><div><h2>Forma de Pagamento</h2><p>Escolha como deseja pagar sua matrícula.</p></div></div>
          <div className="checkout-payment-tabs" role="tablist" aria-label="Forma de pagamento">
            <button role="tab" aria-selected={method === 'pix'} className={method === 'pix' ? 'active' : ''} onClick={() => { setMethod('pix'); setCardMessage('') }}><span className="checkout-tab-icon pix-icon">◈</span><span>Pix<small>Liberação imediata</small></span><b>10% OFF</b></button>
            <button role="tab" aria-selected={method === 'card'} className={method === 'card' ? 'active' : ''} onClick={() => setMethod('card')}><CreditCard size={18}/><span>Cartão de crédito<small>Parcele em até 12x</small></span></button>
          </div>
          {method === 'pix' ? <div className="checkout-pix-content">
            <div className="checkout-offer"><span><Sparkles size={14}/> 10% OFF · Liberação Imediata</span><small>Acesso à plataforma em até 5 segundos após a confirmação.</small></div>
            {!pixReady ? <button className="checkout-primary checkout-generate" onClick={() => { setPixReady(true); setSecondsLeft(899) }}>Gerar Código Pix com Desconto <ArrowRight size={17}/></button> : <div className="checkout-pix-generated">
              <div className="checkout-qr-frame"><MockQrCode/></div>
              <div className="checkout-pix-instructions"><span className="checkout-pix-label"><Zap size={13}/> Pix gerado para você</span><h3>Escaneie o QR Code</h3><p>Abra o app do seu banco e aponte a câmera para o código.</p><div className="checkout-countdown"><Clock3 size={14}/> Expira em <strong>{minutes}:{seconds}</strong></div><button className="checkout-copy-button" onClick={copyPix}>{copied ? <Check size={15}/> : <Copy size={15}/>} {copied ? 'Copiado!' : 'Copiar Código Pix (Copia e Cola)'}</button><button className="checkout-simulate" onClick={() => { setOrderNumber(String(Date.now()).slice(-8)); setApproved(true) }}>Simular Pagamento Aprovado</button></div>
            </div>}
          </div> : <div className="checkout-card-content">
            <div className="checkout-fields"><label className="checkout-field checkout-field-wide">Número do Cartão<input inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000" maxLength={19}/></label><label className="checkout-field checkout-field-wide">Nome Impresso<input autoComplete="cc-name" placeholder="Nome como aparece no cartão"/></label><label className="checkout-field">Validade MM/AA<input autoComplete="cc-exp" placeholder="MM/AA" maxLength={5}/></label><label className="checkout-field">CVV<input inputMode="numeric" autoComplete="cc-csc" placeholder="000" maxLength={4}/></label><label className="checkout-field checkout-field-wide">Parcelamento<select defaultValue="1"><option value="1">1x sem juros · {money(total)}</option>{Array.from({length: 11}, (_, index) => index + 2).map(number => <option key={number} value={number}>{number}x de {money(total / number)}</option>)}</select></label></div>
            <button className="checkout-primary checkout-generate" onClick={() => setCardMessage('A conexão com o processador de pagamentos será ativada na configuração do gateway. Nenhuma cobrança foi realizada.')}>Finalizar Matrícula <ArrowRight size={17}/></button>{cardMessage && <p className="checkout-card-note" role="status">{cardMessage}</p>}
          </div>}
        </section>
        <p className="checkout-legal"><LockKeyhole size={13}/> Seus dados são protegidos e utilizados somente para concluir sua matrícula.</p>
      </section>

      <aside className="checkout-summary" aria-label="Resumo do pacote">
        <div className="checkout-summary-heading"><span>RESUMO DO PACOTE</span><ShieldCheck size={17}/></div>
        <div className="checkout-course-thumb"><div className="checkout-thumb-grid"/><div><span>{course.category.toUpperCase()} · PREPARATÓRIO</span><strong>{course.title}</strong></div><span className="checkout-thumb-board">{course.board}</span></div>
        <div className="checkout-course-info"><strong>{course.role}</strong><span><CheckCircle2 size={13}/> Acesso imediato por 12 meses + Atualizações pós-edital</span></div>
        <div className="checkout-coupon"><label htmlFor="checkout-coupon">Cupom de Desconto</label><div><input id="checkout-coupon" placeholder="Digite seu cupom" value={coupon} onChange={event => setCoupon(event.target.value)} disabled={couponApplied}/><button onClick={applyCoupon} disabled={couponApplied}>{couponApplied ? 'Aplicado' : 'Aplicar'}</button></div>{couponMessage && <small className={couponApplied ? 'coupon-success' : 'coupon-error'} role="status">{couponMessage}</small>}</div>
        <div className="checkout-price-lines"><div><span>Valor original</span><s>{money(original)}</s></div><div><span>Desconto Pix 10%</span><strong>− {money(pixDiscount)}</strong></div>{couponApplied && <div><span>Cupom extra FUTURO5</span><strong>− {money(couponDiscount)}</strong></div>}<div className="checkout-total"><span>Total a pagar</span><strong>{money(total)}</strong></div><small>{method === 'pix' ? 'Preço com desconto Pix aplicado' : 'Até 12x no cartão de crédito'}</small></div>
        <div className="checkout-trust"><span><Zap size={14}/> Acesso Imediato</span><span><ShieldCheck size={14}/> Garantia Incondicional de 7 Dias</span><span><LockKeyhole size={14}/> Pagamento 100% Seguro</span></div>
        <div className="checkout-summary-footer"><Smartphone size={14}/> Acesso pelo computador, tablet ou celular</div>
      </aside>
    </div>
  </main>
}
