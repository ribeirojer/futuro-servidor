import { PlaceholderPage } from '@/components/placeholder-page'

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return (
    <PlaceholderPage
      eyebrow="PEDIDO · ETAPA 2"
      title="Acompanhar pedido"
      description={`O pedido ${id} terá QR Code Pix, contagem de expiração, polling e confirmação automática de acesso.`}
    />
  )
}
