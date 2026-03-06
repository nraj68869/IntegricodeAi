import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Exam from './Exam';
import Dashboard from './Dashboard';
import Login from './Login';

function App() {
  const [user, setUser] = useState(null);

  return (
    <Router>
      <nav style={{ padding: '15px', background: '#f1f5f9', display: 'flex', gap: '20px', borderBottom: '1px solid #ddd' }}>
        <Link to="/" style={{ fontWeight: 'bold', color: '#2563eb', textDecoration: 'none' }}>Exam Portal</Link>
        <Link to="/admin" style={{ fontWeight: 'bold', color: '#1e293b', textDecoration: 'none' }}>Admin Dashboard</Link>
      </nav>

      <Routes>
        <Route path="/" element={
          !user ? <Login onLogin={setUser} /> : <Exam user={user} />
        } />
        <Route path="/admin" element={<Dashboard />} />
      </Routes>
    </Router>
  );
}

export default App;