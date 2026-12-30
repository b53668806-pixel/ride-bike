import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/anton/latin.css'
import '@fontsource/bebas-neue/latin.css'
import '@fontsource-variable/oswald'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import './styles/global.css'
import App from './App'

import './styles/interface.css'
import './styles/pages.css'
import './styles/responsive.css'

createRoot(document.querySelector('#root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
