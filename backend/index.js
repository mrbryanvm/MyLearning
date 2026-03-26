import 'dotenv/config'; // Obligatorio para cargar el DATABASE_URL para Prisma 7
import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

// Prisma V7: Usando estrictamente la variable de entorno del archivo .env
const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// --- CRUD DE TAREAS --- //

// 1. POST: Crear nueva tarea
app.post('/api/tareas', async (req, res) => {
  const { titulo, descripcion } = req.body;
  const nuevaTarea = await prisma.tarea.create({
    data: {
      titulo: titulo,
      descripcion: descripcion,
    },
  });
  res.json(nuevaTarea); // Devolvemos la tarea recién creada al frontend
});

// 2. GET: Leer todas las tareas
app.get('/api/tareas', async (req, res) => {
  const todasLasTareas = await prisma.tarea.findMany({
    orderBy: { creadoEn: 'desc' }, // Las ordenamos por las más nuevas primero
  }); 
  res.json(todasLasTareas);
});

// 3. PUT: Actualizar una tarea (Ej: marcarla como "completada")
app.put('/api/tareas/:id', async (req, res) => {
  const elId = Number(req.params.id); // Capturamos el numero del URL
  const { completada } = req.body;
  
  const tareaActualizada = await prisma.tarea.update({
    where: { id: elId },
    data: { completada: completada },
  });
  res.json(tareaActualizada);
});

// 4. DELETE: Borrar una tarea
app.delete('/api/tareas/:id', async (req, res) => {
  const elId = Number(req.params.id);
  
  await prisma.tarea.delete({
    where: { id: elId },
  });
  res.json({ mensaje: `La Tarea ${elId} fue borrada con éxito de la BD` });
});

// Encender servidor
app.listen(PORT, () => {
  console.log(`Servidor Backend de API listo recibiendo conexiones en http://localhost:${PORT}`);
});
