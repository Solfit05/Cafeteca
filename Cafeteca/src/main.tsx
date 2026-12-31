import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Safari puede ignorar user-scalable=no: se cancela también el gesto de ampliar
document.addEventListener('gesturestart', (e) => e.preventDefault(), {passive: false});

createRoot(document.getElementById('root')!).render(<App />);
