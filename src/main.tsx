import { hydrateRoot, createRoot } from 'react-dom/client'
import '@fontsource-variable/besley/wght.css'
import '@fontsource-variable/libre-franklin/wght.css'
import './styles.css'
import { App } from './App'
import { startCounting } from './count'

const root = document.getElementById('root')!
if (root.firstElementChild) hydrateRoot(root, <App />)
else createRoot(root).render(<App />)

startCounting()
