import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './styles/root.css';
import App from './App.tsx';
import { Background } from './components/Background.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <Background />
  </StrictMode>,
);
