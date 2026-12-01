import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

const rootElement = document.getElementById('root');

if (!rootElement) {
  const fallback = document.createElement('div');
  fallback.style.cssText = 'padding: 24px; font-family: sans-serif; text-align: center; color: #dc2626;';
  fallback.innerHTML = '<h2>Không thể khởi tạo HotelHub PMS</h2><p>Không tìm thấy phần tử HTML root (#root) trên tài liệu.</p>';
  document.body.appendChild(fallback);
  throw new Error('Fatal: Root container (#root) not found in DOM.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
