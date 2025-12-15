
import React, { useState } from 'react';
import Login from './Login';
import GenerateNFT from './GenerateNFT';
import DashboardSummary from './DashboardSummary';
import Clientes from './Clientes';
import Lotes from './Lotes';
import VincularDispositivo from './VincularDispositivo';
import ConsultaClima from './ConsultaClima';
import VerificacionEudr from './VerificacionEudr';


function App() {
  const [isLogged, setIsLogged] = useState(!!localStorage.getItem('token'));
  const [view, setView] = useState('dashboard');
  const [role, setRole] = useState(localStorage.getItem('role') || 'operador');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setIsLogged(false);
    setRole('operador');
  };


  if (!isLogged) {
    return <Login onLogin={() => {
      setIsLogged(true);
      setRole(localStorage.getItem('role') || 'operador');
    }} />;
  }

  return (
    <div className="App">
      <h2>Bienvenido al Dashboard</h2>
      <button onClick={handleLogout}>Cerrar sesión</button>
      <nav style={{margin:'20px 0'}}>
        <button onClick={() => setView('dashboard')}>NFT</button>
        <button onClick={() => setView('clientes')}>Clientes</button>
        <button onClick={() => setView('lotes')}>Lotes</button>
        <button onClick={() => setView('dispositivos')}>Vincular IoT</button>
        <button onClick={() => setView('clima')}>Clima</button>
        <button onClick={() => setView('eudr')}>EUDR/Scoring</button>
        {role === 'admin' && <span style={{marginLeft:20, color:'green'}}><b>ADMIN</b></span>}
      </nav>
      {view === 'dashboard' && <>
        <DashboardSummary />
        <GenerateNFT />
      </>}
      {view === 'clientes' && <Clientes />}
      {view === 'lotes' && <Lotes />}
      {view === 'dispositivos' && <VincularDispositivo />}
      {view === 'clima' && <ConsultaClima />}
      {view === 'eudr' && <VerificacionEudr />}
    </div>
  );
}

export default App;
