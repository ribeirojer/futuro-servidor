import { PlaceholderPage } from '@/components/placeholder-page'

export default async function CheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  return (
    <PlaceholderPage
      eyebrow="CHECKOUT · ETAPA 2"
      title="Finalizar matrícula"
      description={`O checkout de "${slug}" exige login e será conectado à Orders API do Mercado Pago, com Pix e cartão.`}
    />
  )
}
