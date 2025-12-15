import React, { useState, useEffect } from 'react';
import { authFetch } from './utils/authFetch';
import PoligonoMapa from './PoligonoMapa';
import { Box, Button, TextField, Typography, Alert, Paper, List, ListItem, ListItemText, MenuItem, Stack } from '@mui/material';

const exportCsv = (lotes) => {
  if (!lotes.length) return;
  const header = ['ID', 'Producto', 'Cliente', 'Fecha Producción', 'GeoJSON'];
  const rows = lotes.map(l => [l.id, l.producto, l.client?.razonSocial || '', l.fechaProduccion, JSON.stringify(l.poligonoGeojson)]);
  const csv = [header, ...rows].map(r => r.map(x => `"${x}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'lotes.csv';
  a.click();
  URL.revokeObjectURL(url);
};

export default function Lotes() {
  const [lotes, setLotes] = useState([]);
  const [form, setForm] = useState({ client: '', producto: '', poligonoGeojson: '', fechaProduccion: '' });
  const [error, setError] = useState('');
  const [clientes, setClientes] = useState([]);

  const token = localStorage.getItem('token');

  const fetchLotes = async () => {
    try {
      const res = await authFetch('http://localhost:3000/lotes');
      if (!res.ok) throw new Error('Error al obtener lotes');
      setLotes(await res.json());
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchClientes = async () => {
    try {
      const res = await fetch('http://localhost:3000/clients', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Error al obtener clientes');
      setClientes(await res.json());
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => { fetchLotes(); fetchClientes(); }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    try {
      const body = {
        ...form,
        client: { id: Number(form.client) },
        poligonoGeojson: JSON.parse(form.poligonoGeojson)
      };
      const res = await authFetch('http://localhost:3000/lotes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error('Error al registrar lote');
      setForm({ client: '', producto: '', poligonoGeojson: '', fechaProduccion: '' });
      fetchLotes();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Box maxWidth={600} mx="auto" mt={2}>
      <Paper elevation={2} sx={{ p: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">Registro de Lote</Typography>
          <Button onClick={() => exportCsv(lotes)} variant="outlined" size="small">Exportar a CSV</Button>
        </Stack>
        <form onSubmit={handleSubmit}>
          <TextField
            select
            name="client"
            label="Cliente"
            value={form.client}
            onChange={handleChange}
            required
            fullWidth
            margin="dense"
          >
            <MenuItem value="">Selecciona Cliente</MenuItem>
            {clientes.map(c => <MenuItem key={c.id} value={c.id}>{c.razonSocial}</MenuItem>)}
          </TextField>
          <TextField name="producto" label="Producto" value={form.producto} onChange={handleChange} required fullWidth margin="dense" />
          <TextField name="poligonoGeojson" label="Polígono GeoJSON" value={form.poligonoGeojson} onChange={handleChange} required fullWidth margin="dense" multiline rows={3} />
          <TextField name="fechaProduccion" label="Fecha de Producción" type="date" value={form.fechaProduccion} onChange={handleChange} required fullWidth margin="dense" InputLabelProps={{ shrink: true }} />
          <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>Registrar</Button>
        </form>
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      </Paper>
      <Paper elevation={1} sx={{ p: 2, mt: 3 }}>
        <Typography variant="subtitle1" mb={1}>Lotes Registrados</Typography>
        <List>
          {lotes.map(l => (
            <ListItem key={l.id} divider alignItems="flex-start">
              <ListItemText
                primary={`${l.producto} - Cliente: ${l.client?.razonSocial || l.client}`}
                secondary={`Fecha: ${l.fechaProduccion}`}
              />
              <Box sx={{ minWidth: 200, maxWidth: 300 }}>
                <PoligonoMapa geojson={l.poligonoGeojson} />
              </Box>
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
}
