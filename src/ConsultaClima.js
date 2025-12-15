import React, { useState } from 'react';
import { authFetch } from './utils/authFetch';

export default function ConsultaClima() {
  const [form, setForm] = useState({ poligonoGeojson: '', desde: '', hasta: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setResult(null);
    try {
      const res = await authFetch('http://localhost:3000/clima/consulta-historica', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          poligonoGeojson: JSON.parse(form.poligonoGeojson),
          desde: form.desde,
          hasta: form.hasta
        })
      });
      if (!res.ok) throw new Error('Error en consulta de clima');
      setResult(await res.json());
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h3>Consulta Histórica de Clima</h3>
      <form onSubmit={handleSubmit}>
        <textarea name="poligonoGeojson" placeholder="Polígono GeoJSON" value={form.poligonoGeojson} onChange={handleChange} required rows={3} />
        <input name="desde" type="date" value={form.desde} onChange={handleChange} required />
        <input name="hasta" type="date" value={form.hasta} onChange={handleChange} required />
        <button type="submit">Consultar</button>
      </form>
      {error && <div style={{color:'red'}}>{error}</div>}
      {result && (
        <div style={{marginTop:10}}>
          <b>Resumen:</b>
          <pre>{JSON.stringify(result.resumen, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
