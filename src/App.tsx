import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import TestListPage from './components/TestListPage';
import CreateTestPage from './components/CreateTestPage';
import CalculationPage from './components/CalculationPage';
import { storageService } from './services/storageService';

function App() {
  useEffect(() => {
    // Initialize sample data when the app starts
    storageService.initializeSampleData();
  }, []);

  return (
    <Router>
      <div className="App">
        <Navigation />
        <Routes>
          <Route path="/" element={<TestListPage />} />
          <Route path="/create" element={<CreateTestPage />} />
          <Route path="/calculate/:testId" element={<CalculationPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
