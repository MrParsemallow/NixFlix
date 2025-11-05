import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { GoogleOAuthProvider } from '@react-oauth/google';

createRoot(document.getElementById('root')).render(
    <GoogleOAuthProvider clientId="988751026811-eb1cutsc0bpvtg9aug6ng2f5ei50jiku.apps.googleusercontent.com">
  <StrictMode>
    <App />
  </StrictMode>,
    </GoogleOAuthProvider>,
)
