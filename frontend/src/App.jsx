import React from 'react';
import LogInteractionForm from './components/LogInteractionForm';
import AIChatAssistant from './components/AIChatAssistant';
import './App.css';

function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo">SiteGrid CRM</div>
        <nav>
          <a href="#" className="active">Log Interaction</a>
          <a href="#">HCP Directory</a>
          <a href="#">Analytics</a>
        </nav>
      </header>
      <main className="main-content">
        <div className="split-layout">
          <div className="left-panel">
            <LogInteractionForm />
          </div>
          <div className="right-panel">
            <AIChatAssistant />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
