import { useEffect, useRef } from 'react';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Intro from './components/Intro.jsx';
import DocScan from './components/DocScan.jsx';
import Step1Review from './components/Step1Review.jsx';
import Step2Face from './components/Step2Face.jsx';
import Step3Result from './components/Step3Result.jsx';
import OfficerDialog from './components/OfficerDialog.jsx';

// React shell: har component original index.html ka exact markup render karta hai
// (same text, same class, same order, same design).
// Behaviour (camera OCR, MRZ checks, database gate, face/liveness, result/report)
// src/legacy/checkpoint.js me hai - original core.js + master.js + app.js + cursor.js,
// page mount hone ke baad ek baar load hota hai.
export default function App() {
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    import('./legacy/checkpoint.js');
  }, []);
  return (
    <>
      <Nav />
      <main id="top">
        <Hero />
        <Intro />
        <DocScan />
        <Step1Review />
        <Step2Face />
        <Step3Result />
      </main>
      <OfficerDialog />
    </>
  );
}
