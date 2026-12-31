import React from 'react';
import {MotionConfig} from 'framer-motion';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import {ErrorBoundary} from './ErrorPage.jsx';
import './styles.css';
import './editorial.css';
if(['preview','offline'].includes(import.meta.env.MODE)) await import('./demo.js');

createRoot(document.getElementById('root')).render(<MotionConfig reducedMotion="user"><ErrorBoundary><App /></ErrorBoundary></MotionConfig>);
