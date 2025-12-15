import React, { useState } from 'react';
import { authFetch } from './utils/authFetch';

export default function VincularDispositivo() {
  const [form, setForm] = useState({ dispositivoId: '', tipoSensor: '', loteId: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setResult(null);
    try {
      const res = await authFetch('http://localhost:3000/dispositivos/vincular', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...form, loteId: Number(form.loteId) })
      });
      if (!res.ok) throw new Error('Error al vincular dispositivo');
      setResult(await res.json());
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h3>Vincular Dispositivo IoT a Lote</h3>
      <form onSubmit={handleSubmit}>
        <input name="dispositivoId" placeholder="ID Dispositivo" value={form.dispositivoId} onChange={handleChange} required />
        <input name="tipoSensor" placeholder="Tipo Sensor (humedad, temperatura, pH)" value={form.tipoSensor} onChange={handleChange} required />
        <input name="loteId" placeholder="ID Lote" value={form.loteId} onChange={handleChange} required />
        <button type="submit">Vincular</button>
      </form>
      {error && <div style={{color:'red'}}>{error}</div>}
      {result && (
        <div style={{marginTop:10}}>
          <b>Última Lectura Simulada:</b>
          <pre>{JSON.stringify(result.ultimaLectura, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
