import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { BaseStyles, ThemeProvider } from '@primer/react';
import App from './App';
import { ColorModeProvider } from './hooks/useColorMode';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('#root element missing');

createRoot(root).render(
  <StrictMode>
    <ColorModeProvider>
      {(colorMode) => (
        <ThemeProvider colorMode={colorMode}>
          <BaseStyles>
            <HashRouter>
              <App />
            </HashRouter>
          </BaseStyles>
        </ThemeProvider>
      )}
    </ColorModeProvider>
  </StrictMode>,
);
