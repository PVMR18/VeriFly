import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
// Sirf original stylesheet. Koi Tailwind preflight / CSS reset nahi hai,
// isliye design bilkul original jaisa rehta hai.
import './styles/design.css';

createRoot(document.getElementById('root')).render(<App />);
