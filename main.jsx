import React from 'react';
import {MotionConfig} from 'framer-motion';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './editorial.css';
if(import.meta.env.MODE==='preview') await import('./demo.js');

createRoot(document.getElementById('root')).render(<MotionConfig reducedMotion="user"><App /></MotionConfig>);
