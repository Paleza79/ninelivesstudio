import { FaWhatsapp } from 'react-icons/fa6'
import { useLocation } from 'react-router-dom'
import './WhatsAppChat.css'

export default function WhatsAppChat() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/admin')) return null
  const message = 'Hi Laura! I am visiting the Ninelives Studio website and would like information about studio hire or photography with Fotografa AU.'
  return (
    <a className="whatsapp-chat" href={`https://wa.me/61468704268?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp (opens in a new tab)">
      <FaWhatsapp size={26} aria-hidden="true" />
      <span>Chat with us</span>
    </a>
  )
}
