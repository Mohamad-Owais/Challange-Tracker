import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import CreateChallenge from './pages/CreateChallenge';
import ChallengeDetail from './pages/ChallengeDetail';
import CompletedChallenges from './pages/CompletedChallenges';
import './index.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/create" element={<CreateChallenge />} />
        <Route path="/challenge/:id" element={<ChallengeDetail />} />
        <Route path="/completed" element={<CompletedChallenges />} />
      </Routes>
    </Router>
  );
}

export default App;
