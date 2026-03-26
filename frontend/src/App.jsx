import { useEffect, useState } from 'react';

function App() {
  const [tareas, setTareas] = useState([]);
  const [titulo, setTitulo] = useState('');

  // SECCIÓN 1: LÓGICA Y PETICIONES (JavaScript)

  // Cargar Tareas al inicio de la página contactando el Backend
  useEffect(() => {
    fetch('http://localhost:3000/api/tareas')
      .then(respuesta => respuesta.json())
      .then(datos => setTareas(datos))
      .catch(error => console.error("Error al conectar al backend:", error));
  }, []);

  const crearTarea = async (e) => {
    e.preventDefault(); // Evita que la página recargue al enviar el formulario
    if (!titulo.trim()) return;

    // Llama al servidor enviando un POST (Crear)
    const res = await fetch('http://localhost:3000/api/tareas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo, descripcion: null }), 
    });
    
    // El servidor responde con la tarea que la Base de Datos acaba de insertar
    const nueva = await res.json();
    setTareas([nueva, ...tareas]); // La mostramos al instante en React
    setTitulo(''); // Limpiamos el texto
  };

  const borrarTarea = async (id) => {
    // Alerta al servidor para borrar
    await fetch(`http://localhost:3000/api/tareas/${id}`, {
      method: 'DELETE',
    });
    // Quitamos la tarea borrada de nuestra pantalla usando un filtro
    setTareas(tareas.filter(t => t.id !== id));
  };

  const completarTarea = async (id, estadoActual) => {
    // Dice al servidor que modifique este ID (Cambiar el booleano 'completada' en DB)
    const res = await fetch(`http://localhost:3000/api/tareas/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completada: !estadoActual }),
    });
    const tareaActualizada = await res.json();
    // Actualiza sólo esa caja específica con los nuevos datos
    setTareas(tareas.map(t => (t.id === id ? tareaActualizada : t)));
  };

  // SECCIÓN 2: INTERFAZ DE USUARIO (HTML + Clases Tailwind)
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 tracking-tight drop-shadow-sm">
            Taller de Software
          </h1>
          <p className="mt-2 text-lg text-slate-600 font-medium">Tu primer ecosistema Full-Stack PERN</p>
        </div>

        {/* Creador de tareas (Formulario) */}
        <div className="bg-white/70 backdrop-blur-xl shadow-xl rounded-2xl p-6 mb-8 border border-white/50">
          <form onSubmit={crearTarea} className="flex gap-4">
            <input
              type="text"
              className="flex-1 rounded-xl border border-slate-200 bg-white/50 px-4 py-3 text-slate-700 shadow-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-300 focus:outline-none transition-all duration-300 placeholder-slate-400"
              placeholder="¿Qué misión conceptual vamos a dominar hoy?"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
            />
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl shadow-md cursor-pointer hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 active:scale-95"
            >
              Añadir Misión
            </button>
          </form>
        </div>

        {/* Lista de tareas leídas del Backend */}
        <div className="space-y-4">
          {tareas.map(tarea => (
            <div 
              key={tarea.id} 
              className={`group flex items-center justify-between p-5 bg-white/60 backdrop-blur-md border border-white/60 rounded-2xl shadow-sm hover:bg-white/80 hover:shadow-md transition-all duration-300 ${tarea.completada ? 'opacity-75 bg-green-50/50 hover:bg-green-100/50' : ''}`}
            >
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => completarTarea(tarea.id, tarea.completada)}
                  className={`w-7 h-7 rounded-full border-2 cursor-pointer flex items-center justify-center transition-colors duration-300 ${tarea.completada ? 'bg-green-500 border-green-500' : 'bg-white border-slate-300 hover:border-indigo-400'}`}
                >
                  {tarea.completada && <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                </button>
                <div className="flex flex-col">
                  <span className={`text-xl font-medium transition-colors duration-300 ${tarea.completada ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                    {tarea.titulo}
                  </span>
                  <span className="text-xs text-slate-400 mt-1 uppercase font-bold tracking-wider">
                    {tarea.creadoEn ? new Date(tarea.creadoEn).toLocaleDateString() : 'Nuevo'}
                  </span>
                </div>
              </div>
              <button 
                onClick={() => borrarTarea(tarea.id)}
                className="opacity-0 cursor-pointer group-hover:opacity-100 p-2 text-rose-400 hover:text-white hover:bg-rose-500 rounded-lg transition-all duration-300"
                title="Eliminar tarea"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          ))}
          
          {tareas.length === 0 && (
            <div className="text-center py-12 px-4 bg-white/40 rounded-3xl border border-white/60 border-dashed backdrop-blur-sm">
              <svg className="mx-auto h-12 w-12 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
              <h3 className="mt-3 text-sm font-semibold text-slate-700">Sin Datos</h3>
              <p className="mt-1 text-sm text-slate-500">Aún no existe nada en la Base de Datos SQLite.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
