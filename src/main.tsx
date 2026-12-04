// Stylesheet order is part of the design and must stay explicit: feature styles first, global styles last.
// (This is the cascade the app has always rendered with; do not import CSS anywhere else.)
import './features/product/components/museum.css';
import './styles/globals.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app/App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);