import { FiArrowUp } from 'react-icons/fi'

function Footer({ displayName }: { displayName: string }) {
  return (
    <footer className="site-footer">
      <p>&copy; {new Date().getFullYear()} {displayName}</p>
      <a href="#top">Back to top <FiArrowUp aria-hidden="true" /></a>
    </footer>
  )
}

export default Footer
