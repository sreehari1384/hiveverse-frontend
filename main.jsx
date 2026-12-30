import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
if(import.meta.env.MODE==='preview') await import('./demo.js');

createRoot(document.getElementById('root')).render(<App />);
