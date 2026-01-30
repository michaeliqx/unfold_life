import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Home from './pages/Home';
import Create from './pages/Create';
import Panel from './pages/Panel';
import WhatIf from './pages/WhatIf';
import Wish from './pages/Wish';
import Story from './pages/Story';
import History from './pages/History';

function App() {
  return (
    <Router>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<Create />} />
          <Route path="/panel/:id" element={<Panel />} />
          <Route path="/whatif/:id" element={<WhatIf />} />
          <Route path="/wish/:id" element={<Wish />} />
          <Route path="/story/:id" element={<Story />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </AnimatePresence>
    </Router>
  );
}

export default App;
