import React, { useState, useEffect, useRef } from 'react';
  const exportCsv = () => {
    if (!clientes.length) return;
    const header = ['ID', 'Razón Social', 'RUC/NIT', 'Contacto', 'Archivo Legalidad'];
    const rows = clientes.map(c => [c.id, c.razonSocial, c.rucNit, c.contactoPrincipal, c.legalidadArchivo || '']);
    const csv = [header, ...rows].map(r => r.map(x => `"${x}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'clientes.csv';
    a.click();
    URL.revokeObjectURL(url);
  };
import axios from 'axios';

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState({ razonSocial: '', rucNit: '', contactoPrincipal: '', legalidadArchivo: '' });
    const fileInput = useRef(null);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');

  const fetchClientes = async () => {
    try {
        const res = await authFetch('http://localhost:3000/clients');
      if (!res.ok) throw new Error('Error al obtener clientes');
      setClientes(await res.json());
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => { fetchClientes(); }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    let legalidadArchivoUrl = form.legalidadArchivo;
    // Si hay archivo, subirlo primero
    if (fileInput.current && fileInput.current.files[0]) {
      const data = new FormData();
      data.append('file', fileInput.current.files[0]);
      try {
        const res = await axios.post('http://localhost:3000/upload/legalidad', data, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        legalidadArchivoUrl = res.data.url;
      } catch (err) {
        setError('Error al subir archivo');
        return;
      }
    }
    try {
        const res = await authFetch('http://localhost:3000/clients', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ ...form, legalidadArchivo: legalidadArchivoUrl })
        });
      if (!res.ok) throw new Error('Error al registrar cliente');
      setForm({ razonSocial: '', rucNit: '', contactoPrincipal: '', legalidadArchivo: '' });
      if (fileInput.current) fileInput.current.value = '';
      fetchClientes();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <Box maxWidth={500} mx="auto" mt={2}>
        <Paper elevation={2} sx={{ p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Registro de Cliente</Typography>
            <Button onClick={exportCsv} variant="outlined" size="small">Exportar a CSV</Button>
          </Stack>
          <form onSubmit={handleSubmit}>
            <TextField name="razonSocial" label="Razón Social" value={form.razonSocial} onChange={handleChange} required fullWidth margin="dense" />
            <TextField name="rucNit" label="RUC/NIT" value={form.rucNit} onChange={handleChange} required fullWidth margin="dense" />
            <TextField name="contactoPrincipal" label="Email de Contacto" value={form.contactoPrincipal} onChange={handleChange} required fullWidth margin="dense" />
            <Button component="label" variant="outlined" sx={{ mt: 1 }}>
              Subir Archivo Legalidad
              <input type="file" ref={fileInput} accept="application/pdf,image/*" hidden />
            </Button>
            <TextField name="legalidadArchivo" label="Archivo Legalidad (URL)" value={form.legalidadArchivo} onChange={handleChange} fullWidth margin="dense" />
            <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>Registrar</Button>
          </form>
          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
        </Paper>
        <Paper elevation={1} sx={{ p: 2, mt: 3 }}>
          <Typography variant="subtitle1" mb={1}>Clientes Registrados</Typography>
          <List>
            {clientes.map(c => (
              <ListItem key={c.id} divider>
                <ListItemText
                  primary={`${c.razonSocial} - ${c.rucNit}`}
                  secondary={
                    <>
                      {c.contactoPrincipal}
                      {c.legalidadArchivo && (
                        <span> | <Link href={c.legalidadArchivo} target="_blank" rel="noopener">Ver Archivo</Link></span>
                      )}
                    </>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      </Box>
    </div>
  );
}
