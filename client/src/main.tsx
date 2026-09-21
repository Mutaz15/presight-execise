import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { DirectoryPage } from './DirectoryPage';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DirectoryPage />
  </StrictMode>,
);
