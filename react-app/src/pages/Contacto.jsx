import { useState } from 'react';
import { validarCorreo } from '../utils/validaciones.js';

export default function Contacto() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [comentario, setComentario] = useState('');
  const [errores, setErrores] = useState({});
  const [exito, setExito] = useState(false);

  // Reglas de validación (se usan en tiempo real y al enviar)
  const validar = (n, c, m) => {
    const err = {};
    if (!n.trim()) err.nombre = 'El nombre es obligatorio.';
    if (!validarCorreo(c)) {
      err.correo = 'Dominio no permitido. Usa @duoc.cl, @profesor.duoc.cl o @gmail.com';
    }
    if (!m.trim()) err.comentario = 'El comentario es obligatorio.';
    return err;
  };

  const handleBlur = () => setErrores(validar(nombre, correo, comentario));

  const handleSubmit = (e) => {
    e.preventDefault();
    setExito(false);
    const err = validar(nombre, correo, comentario);

    setErrores(err);
    if (Object.keys(err).length === 0) {
      setExito(true);
      setNombre('');
      setCorreo('');
      setComentario('');
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-8 col-lg-6">
        <div className="card bg-secondary bg-opacity-10 border-secondary text-light p-4">
          <div className="text-center mb-4">
            <img src="/assets/img/logo.png" alt="Logo" width="55" height="55" className="mb-2" />
            <h1 className="h4 fw-bold text-success">Centro de Ayuda y Contacto</h1>
            <p className="text-secondary small">
              ¿Tienes dudas con un juego o tu cuenta? Envíanos un mensaje.
            </p>
          </div>

          {exito && (
            <div className="alert alert-success py-2 small text-center">
              ¡Mensaje enviado con éxito! Te responderemos a la brevedad.
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="contacto-nombre" className="form-label small">Nombre Completo *</label>
              <input
                id="contacto-nombre"
                name="nombre"
                autoComplete="name"
                type="text"
                maxLength="100"
                value={nombre}
                onChange={(e) => { setNombre(e.target.value); if (errores.nombre) setErrores(validar(e.target.value, correo, comentario)); }}
                onBlur={handleBlur}
                className={`form-control bg-dark text-light border-secondary ${
                  errores.nombre ? 'is-invalid' : ''
                }`}
              />
              {errores.nombre && <div className="invalid-feedback">{errores.nombre}</div>}
            </div>

            <datalist id="contacto-correos">

              {['duoc.cl', 'profesor.duoc.cl', 'gmail.com'].map((d) => (


                <option key={d} value={`${correo.split('@')[0] || 'usuario'}@${d}`} />


              ))}

            </datalist>

            <div className="mb-3">
              <label htmlFor="contacto-correo" className="form-label small">Correo Electrónico *</label>
              <input
                id="contacto-correo"
                name="correo"
                autoComplete="email"
                list="contacto-correos"
                type="email"
                maxLength="100"
                placeholder="ejemplo@duoc.cl / @gmail.com"
                value={correo}
                onChange={(e) => { setCorreo(e.target.value); if (errores.correo) setErrores(validar(nombre, e.target.value, comentario)); }}
                onBlur={handleBlur}
                className={`form-control bg-dark text-light border-secondary ${
                  errores.correo ? 'is-invalid' : ''
                }`}
              />
              {errores.correo && <div className="invalid-feedback">{errores.correo}</div>}
            </div>

            <div className="mb-3">
              <label htmlFor="contacto-comentario" className="form-label small">
                Comentario o Consulta * (Máx. 500 caracteres)
              </label>
              <textarea
              id="contacto-comentario"
              name="comentario"
              autoComplete="off"
                rows="4"
                maxLength="500"
                value={comentario}
                onChange={(e) => { setComentario(e.target.value.slice(0, 500)); if (errores.comentario) setErrores(validar(nombre, correo, e.target.value)); }}
                onBlur={handleBlur}
                className={`form-control bg-dark text-light border-secondary ${
                  errores.comentario ? 'is-invalid' : ''
                }`}
              ></textarea>
              <div className="text-end small text-secondary mt-1">
                {comentario.length} / 500 caracteres
              </div>
              {errores.comentario && (
                <div className="text-danger small">{errores.comentario}</div>
              )}
            </div>

            <button type="submit" className="btn btn-success w-100">
              Enviar Mensaje
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
