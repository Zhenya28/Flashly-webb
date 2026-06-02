import { Route, Routes } from 'react-router-dom';
import { FlashlyProvider } from './context/FlashlyContext';
import EkranFiszki from './pages/EkranFiszki';
import ListaKolekcji from './pages/ListaKolekcji';
import PodsumowanieSesji from './pages/PodsumowanieSesji';
import Statystyki from './pages/Statystyki';
import SzczegolKolekcji from './pages/SzczegolKolekcji';

const App = () => (
  <FlashlyProvider>
    <Routes>
      <Route path="/" element={<ListaKolekcji />} />
      <Route path="/kolekcja/:id" element={<SzczegolKolekcji />} />
      <Route path="/kolekcja/:id/sesja" element={<EkranFiszki />} />
      <Route path="/kolekcja/:id/podsumowanie" element={<PodsumowanieSesji />} />
      <Route path="/statystyki" element={<Statystyki />} />
    </Routes>
  </FlashlyProvider>
);

export default App;
