import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '../src/styles/index.css'
import '../src/styles/themes.css'
import './styles.css'

import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {App} from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
