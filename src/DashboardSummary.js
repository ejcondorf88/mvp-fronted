import React, { useEffect, useState } from 'react';

export default function DashboardSummary() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:3000/dashboard/summary', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Error al obtener métricas');
        setSummary(await res.json());
      } catch (err) {
        setError(err.message);
      }
    };
    fetchSummary();
  }, []);

  if (error) return <div style={{color:'red'}}>{error}</div>;
  if (!summary) return <div>Cargando métricas...</div>;

  return (
    <div style={{margin:'20px 0'}}>
      <h3>Métricas Generales</h3>
      <div style={{display:'flex', gap:30}}>
        <div style={{background:'#e3f2fd', padding:20, borderRadius:8}}>
          <b>Clientes</b><br />
          <span style={{fontSize:28}}>{summary.totalClientes}</span>
        </div>
        <div style={{background:'#e8f5e9', padding:20, borderRadius:8}}>
          <b>Lotes</b><br />
          <span style={{fontSize:28}}>{summary.totalLotes}</span>
        </div>
        <div style={{background:'#fff3e0', padding:20, borderRadius:8}}>
          <b>NFTs Emitidos</b><br />
          <span style={{fontSize:28}}>{summary.totalNfts}</span>
        </div>
      </div>
    </div>
  );
}
