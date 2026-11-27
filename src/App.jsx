import { useState, useEffect } from 'react'
import { supabase } from './supabase'

function App() {
  const [estudiantes, setEstudiantes] = useState([])
  const [nombre, setNombre] = useState('')
  const [edad, setEdad] = useState('')
  const [carrera, setCarrera] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [editando, setEditando] = useState(null)
  const [mensaje, setMensaje] = useState('')
  const [ocupado, setOcupado] = useState(false)

  useEffect(() => {
    cargarEstudiantes()
  }, [])

  // READ: Consultar
  async function cargarEstudiantes() {
    const { data, error } = await supabase
      .from('estudiantes')
      .select('*')
      .order('id')

    if (error) {
      setMensaje(error.message)
    } else {
      setEstudiantes(data)
    }
  }

  function limpiar() {
    setNombre('')
    setEdad('')
    setCarrera('')
    setEditando(null)
  }

  // CREATE y UPDATE
  async function guardar(e) {
    e.preventDefault()

    if (!nombre.trim() || !carrera.trim() ||
        !Number.isInteger(Number(edad)) || Number(edad) <= 0) {
      setMensaje('Completa correctamente los campos')
      return
    }

    setOcupado(true)

    const datos = {
      nombre: nombre.trim(),
      edad: Number(edad),
      carrera: carrera.trim()
    }

    try {
      const { error } = editando !== null
        ? await supabase
            .from('estudiantes')
            .update(datos)
            .eq('id', editando)
        : await supabase
            .from('estudiantes')
            .insert(datos)

      if (error) throw error

      setMensaje(editando !== null
        ? 'Estudiante actualizado'
        : 'Estudiante registrado')

      limpiar()
      await cargarEstudiantes()
    } catch (error) {
      setMensaje(error.message)
    } finally {
      setOcupado(false)
    }
  }

  function editar(estudiante) {
    setEditando(estudiante.id)
    setNombre(estudiante.nombre)
    setEdad(estudiante.edad)
    setCarrera(estudiante.carrera)
  }

  // DELETE: Eliminar
  async function eliminar(id) {
    if (!confirm('¿Eliminar este estudiante?')) return

    const { error } = await supabase
      .from('estudiantes')
      .delete()
      .eq('id', id)

    if (error) {
      setMensaje(error.message)
    } else {
      setMensaje('Estudiante eliminado')
      if (editando === id) limpiar()
      await cargarEstudiantes()
    }
  }

  const filtrados = estudiantes.filter(e =>
    `${e.nombre} ${e.carrera}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  )

  const estiloInput =
    'w-full bg-slate-900 border border-slate-700 rounded-lg p-3 outline-none focus:border-blue-500'

  return (
    <main className="min-h-screen bg-slate-950 text-white p-5 md:p-10">

      <div className="max-w-6xl mx-auto">

        <p className="text-blue-400 font-semibold mb-2">
          SISTEMA ACADÉMICO
        </p>

        <h1 className="text-4xl font-bold mb-2">
          Gestión de estudiantes
        </h1>

        <p className="text-slate-400 mb-8">
          Administra los registros académicos
        </p>

        <div className="grid md:grid-cols-2 gap-4 mb-8">

          <div className="bg-slate-800 rounded-xl p-6">
            <p className="text-slate-400">Total de estudiantes</p>
            <h2 className="text-4xl font-bold mt-2">
              {estudiantes.length}
            </h2>
          </div>

          <div className="bg-slate-800 rounded-xl p-6">
            <p className="text-slate-400">Carreras registradas</p>
            <h2 className="text-4xl font-bold mt-2 text-blue-400">
              {new Set(estudiantes.map(e => e.carrera)).size}
            </h2>
          </div>

        </div>

        <form
          onSubmit={guardar}
          className="bg-slate-800 rounded-xl p-6 mb-8"
        >
          <h2 className="text-xl font-bold mb-4">
            {editando !== null
              ? 'Editar estudiante'
              : 'Nuevo estudiante'}
          </h2>

          <div className="grid md:grid-cols-3 gap-4">

            <input
              className={estiloInput}
              placeholder="Nombre completo"
              aria-label="Nombre completo"
              value={nombre}
              maxLength={100}
              onChange={e => setNombre(e.target.value)}
              required
            />

            <input
              className={estiloInput}
              type="number"
              placeholder="Edad"
              aria-label="Edad"
              value={edad}
              onChange={e => setEdad(e.target.value)}
              min="1"
              required
            />

            <input
              className={estiloInput}
              placeholder="Carrera"
              aria-label="Carrera"
              value={carrera}
              maxLength={100}
              onChange={e => setCarrera(e.target.value)}
              required
            />

          </div>

          <div className="flex gap-3 mt-4">

            <button
              disabled={ocupado}
              className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg disabled:opacity-50"
            >
              {ocupado
                ? 'Guardando...'
                : editando !== null
                  ? 'Actualizar'
                  : 'Registrar estudiante'}
            </button>

            {editando !== null && (
              <button
                type="button"
                onClick={limpiar}
                className="bg-slate-600 px-6 py-3 rounded-lg"
              >
                Cancelar
              </button>
            )}

          </div>
        </form>

        {mensaje && (
          <div role="status" className="bg-slate-800 border border-slate-600 p-4 rounded-lg mb-6">
            {mensaje}
          </div>
        )}

        <input
          className={`${estiloInput} mb-6`}
          placeholder="Buscar por nombre o carrera..."
          aria-label="Buscar estudiantes"
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
        />

        <div className="bg-slate-800 rounded-xl overflow-x-auto">

          <table className="w-full text-left">

            <thead className="bg-slate-700">
              <tr>
                <th className="p-4">Nombre</th>
                <th className="p-4">Edad</th>
                <th className="p-4">Carrera</th>
                <th className="p-4">Acciones</th>
              </tr>
            </thead>

            <tbody>

              {filtrados.map(e => (
                <tr
                  key={e.id}
                  className="border-b border-slate-700"
                >
                  <td className="p-4">{e.nombre}</td>
                  <td className="p-4">{e.edad}</td>
                  <td className="p-4">{e.carrera}</td>

                  <td className="p-4 flex gap-2">

                    <button
                      onClick={() => editar(e)}
                      className="bg-blue-600 px-3 py-2 rounded-lg"
                    >
                      Editar
                    </button>

                    <button
                      onClick={() => eliminar(e.id)}
                      className="bg-red-600 px-3 py-2 rounded-lg"
                    >
                      Eliminar
                    </button>

                  </td>
                </tr>
              ))}

              {filtrados.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-slate-400">
                    No se encontraron estudiantes
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

    </main>
  )
}

export default App