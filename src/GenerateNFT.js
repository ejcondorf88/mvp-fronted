import React, { useState } from 'react';
import { QRCode } from 'qrcode.react';

export default function GenerateNFT() {
  const [loteId, setLoteId] = useState('');
  const [datos, setDatos] = useState('{}');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3000/lote/${loteId}/generate-nft`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: datos
      });
      if (!res.ok) throw new Error('Error generando NFT');
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Generar NFT para Lote</h3>
      <input
        type="text"
        placeholder="ID del Lote"
        value={loteId}
        onChange={e => setLoteId(e.target.value)}
        required
      />
      <textarea
        placeholder="Datos de cumplimiento (JSON)"
        value={datos}
        onChange={e => setDatos(e.target.value)}
        rows={6}
        style={{width:'100%'}}
        required
      />
      <button type="submit">Generar NFT</button>
      {error && <div style={{color:'red'}}>{error}</div>}
      {result && (
        <div style={{marginTop:20}}>
          <div><b>Token ID:</b> {result.tokenId}</div>
          <div><b>URL NFT:</b> <a href={result.url} target="_blank" rel="noopener noreferrer">{result.url}</a></div>
          <div style={{marginTop:10}}>
            <QRCode value={result.url} size={180} />
            <div style={{fontSize:12, marginTop:5}}>Escanea para ver el NFT</div>
          </div>
        </div>
      )}
    </form>
  );
}
