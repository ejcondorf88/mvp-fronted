import React, { useState } from 'react';
import { authFetch } from './utils/authFetch';

export default function VerificacionEudr() {
  const [poligono, setPoligono] = useState('');
  const [deforestacion, setDeforestacion] = useState(null);
  const [score, setScore] = useState(null);
  const [datosClima, setDatosClima] = useState('{}');
  const [datosIot, setDatosIot] = useState('{}');
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');

  const verificar = async () => {
    setError('');
    setDeforestacion(null);
    try {
      const res = await authFetch('http://localhost:3000/eudr/verificar-deforestacion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ poligonoGeojson: JSON.parse(poligono) })
      });
      if (!res.ok) throw new Error('Error en verificación');
      setDeforestacion((await res.json()).estadoDeforestacion);
    } catch (err) {
      setError(err.message);
    }
  };

  const calcularScore = async () => {
    setError('');
    setScore(null);
    try {
      const res = await authFetch('http://localhost:3000/eudr/scoring', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          deforestacion,
          datosClima: JSON.parse(datosClima),
          datosIot: JSON.parse(datosIot)
        })
      });
      if (!res.ok) throw new Error('Error en scoring');
      setScore(await res.json());
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h3>Verificación EUDR y Scoring</h3>
      <textarea placeholder="Polígono GeoJSON" value={poligono} onChange={e => setPoligono(e.target.value)} rows={3} />
      <button onClick={verificar} disabled={!poligono}>Verificar Deforestación</button>
      {deforestacion && <div>Resultado: <b>{deforestacion}</b></div>}
      <hr />
      <textarea placeholder="Datos Clima (JSON)" value={datosClima} onChange={e => setDatosClima(e.target.value)} rows={2} />
      <textarea placeholder="Datos IoT (JSON)" value={datosIot} onChange={e => setDatosIot(e.target.value)} rows={2} />
      <button onClick={calcularScore} disabled={!deforestacion}>Calcular Score</button>
      {score && <div>Score: <b>{score.score}</b> | Estatus: <b>{score.estatus}</b></div>}
      {error && <div style={{color:'red'}}>{error}</div>}
    </div>
  );
}
