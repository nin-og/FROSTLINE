import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { root } from './Launch';
import '@series-inc/rundot-game-sdk/api';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';


const render = (node: ReactNode) => {
  root.render(<StrictMode>{node}</StrictMode>);
};

render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
