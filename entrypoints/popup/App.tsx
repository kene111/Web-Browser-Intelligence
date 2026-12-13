import wxtLogo from '/wxt.svg';
import { useState } from 'react';

import reactLogo from '@/assets/react.svg';

import './App.css';

function App() {
  const openDashboard = () => {
    browser.tabs.create({
      url: browser.runtime.getURL("/dashboard.html"),
    });
  };

  return (
    <div className="w-72 bg-zinc-950 p-5 text-white">
      <h2 className="text-lg font-bold">
        Browser Intelligence
      </h2>

      <p className="my-3 text-sm text-zinc-400">
        Understand and optimize your browser.
      </p>

      <button
        onClick={openDashboard}
        className="w-full rounded-lg bg-blue-600 p-3 text-sm font-medium hover:bg-blue-500"
      >
        Open Dashboard
      </button>
    </div>
  );
}

export default App;
