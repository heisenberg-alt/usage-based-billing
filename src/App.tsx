import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import Home from './pages/Home';
import Plans from './pages/Plans';
import Models from './pages/Models';
import Calculator from './pages/Calculator';
import Tips from './pages/Tips';
import Faq from './pages/Faq';

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/plans" element={<Plans />} />
        <Route path="/models" element={<Models />} />
        <Route path="/calculator" element={<Calculator />} />
        <Route path="/tips" element={<Tips />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </AppLayout>
  );
}
