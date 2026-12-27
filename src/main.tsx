import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { RiderAuthProvider } from './context/RiderAuthContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RiderAuthProvider>
      <App />
    </RiderAuthProvider>
  </StrictMode>
);
