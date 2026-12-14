import { FiMail } from 'react-icons/fi'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

function ContactSection({ email }: { email: string }) {
  return (
    <a
      className={cn(buttonVariants({ size: 'lg' }), 'email-link')}
      href={`mailto:${email}`}
    >
      <FiMail aria-hidden="true" />
      Email me
    </a>
  )
}

export default ContactSection
