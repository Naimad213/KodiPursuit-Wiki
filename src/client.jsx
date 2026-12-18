import { hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import './style.css';

const data = JSON.parse(document.getElementById('page-data').textContent);
hydrateRoot(document.getElementById('root'), <App {...data} />);
