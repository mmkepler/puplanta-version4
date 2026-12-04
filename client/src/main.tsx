import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthContextProvider } from './lib/context/AuthContext.jsx';
import { ModalContextProvider } from './lib/context/ModalContext.jsx';
import { HelmetProvider } from 'react-helmet-async';
import '@fontsource/leckerli-one';
import './styles/index.css';
import App from './App.js';

const rootElement = document.getElementById('root');

if (rootElement === null) {
  throw new Error('Root element not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <AuthContextProvider>
      <ModalContextProvider>
        <HelmetProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </HelmetProvider>
      </ModalContextProvider>
    </AuthContextProvider>
  </StrictMode>
);
