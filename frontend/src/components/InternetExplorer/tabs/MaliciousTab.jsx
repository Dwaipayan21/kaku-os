import { useEffect } from 'react';
import { armInfection } from '../../Virus/virusWorld';

export function MaliciousTab() {
  useEffect(() => {
    armInfection(); // starts the hidden timer; safe to call many times
  }, []);

  return (
    <div className="ie-sus-page">
      <h2>CONGRATULATIONS!!!</h2>
      <p>You are visitor #1,000,000. Claim your FREE PRIZE!</p>
      <p className="ie-loading">Loading...</p>
    </div>
  );
}