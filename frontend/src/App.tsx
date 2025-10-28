import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import UploadPage from './pages/UploadPage';
import JudgesPage from './pages/JudgesPage';
import QueuesPage from './pages/QueuesPage';
import ResultsPage from './pages/ResultsPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <nav className="navbar">
          <h1>AI Judge Platform</h1>
          <div className="nav-links">
            <Link to="/">Upload</Link>
            <Link to="/judges">Judges</Link>
            <Link to="/queues">Queues</Link>
            <Link to="/results">Results</Link>
          </div>
        </nav>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<UploadPage />} />
            <Route path="/judges" element={<JudgesPage />} />
            <Route path="/queues" element={<QueuesPage />} />
            <Route path="/results" element={<ResultsPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
