import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import {
  REGIONES_COMUNAS,
  validarCorreo,
  validarRun,
} from '../utils/validaciones.js';

export default function Registro() {
  const { registerUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    run: '',
    nombre: '',
    apellidos: '',
    correo: '',
    password: '',
    confirmPassword: '',
    region: 'Región Metropolitana de Santiago',
    comuna: 'Santiago',
    calle: '',
    departamento: '',
  });

  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');

  const regionObj =
    REGIONES_COMUNAS.find((r) => r.nombre === form.region) || REGIONES_COMUNAS[0];

  // Reglas de validación: se aplican en tiempo real (al salir del campo y al escribir) y al enviar
  const validar = (f) => {
    const err = {};
    if (!validarRun(f.run)) {
      err.run = 'RUN inválido: revisa el dígito verificador (sin puntos ni guión, ej: 190110222).';
    }
    if (!f.nombre.trim()) err.nombre = 'Ingresa tu nombre.';
    if (!f.apellidos.trim()) err.apellidos = 'Ingresa tus apellidos.';
    if (!validarCorreo(f.correo)) {
      err.correo = 'Usa @duoc.cl, @profesor.duoc.cl o @gmail.com.';
    }
    if (f.password.length < 4 || f.password.length > 10) {
      err.password = 'La contraseña debe tener entre 4 y 10 caracteres.';
    }
    if (f.password !== f.confirmPassword) {
      err.confirmPassword = 'Las contraseñas no coinciden.';
    }
    if (!f.calle.trim()) err.calle = 'Ingresa tu dirección.';
    return err;
  };

  // Muestra el error de un campo solo si el usuario ya lo tocó
  const handleBlur = (e) => {
    const { name } = e.target;
    setTocados((prev) => ({ ...prev, [name]: true }));
    setErrores(validar(form));
  };

  // Sugerencias de dominio para el correo (datalist)
  const usuarioCorreo = form.correo.split('@')[0];
  const sugerenciasCorreo = usuarioCorreo
    ? ['duoc.cl', 'profesor.duoc.cl', 'gmail.com'].map((d) => `${usuarioCorreo}@${d}`)
    : [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'region') {
      const reg = REGIONES_COMUNAS.find((r) => r.nombre === value);
      setForm((prev) => ({
        ...prev,
        region: value,
        comuna: reg ? reg.comunas[0] : '',
      }));
    } else {
      const nuevo = { ...form, [name]: value };
      setForm(nuevo);
      // Error en tiempo real: solo en campos que ya se tocaron
      if (tocados[name] || (name === 'password' && tocados.confirmPassword)) setErrores(validar(nuevo));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorGeneral('');
    const err = validar(form);
    setTocados({ run: true, nombre: true, apellidos: true, correo: true, password: true, confirmPassword: true, calle: true });
    setErrores(err);
    if (Object.keys(err).length > 0) return;

    const res = await registerUser(form);
    if (!res.ok) {
      setErrorGeneral(res.error);
      return;
    }
    navigate('/');
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-8">
        <div className="card bg-secondary bg-opacity-10 border-secondary text-light p-4">
          <h1 className="h4 fw-bold text-success text-center mb-4">
            Registro de Usuario
          </h1>

          {errorGeneral && (
            <div className="alert alert-danger py-2 small">{errorGeneral}</div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <datalist id="reg-correos">
              {sugerenciasCorreo.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label htmlFor="reg-run" className="form-label small">RUN (Sin puntos ni guión) *</label>
                <input
                  id="reg-run"
                  type="text"
                  name="run"
                  autoComplete="off"
                  maxLength={9}
                  placeholder="Ej: 190110222"
                  value={form.run}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`form-control bg-dark text-light border-secondary ${
                    (tocados.run && errores.run) ? 'is-invalid' : ''
                  }`}
                />
                {(tocados.run && errores.run) && <div className="invalid-feedback">{(tocados.run && errores.run)}</div>}
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="reg-correo" className="form-label small">Correo Electrónico *</label>
                <input
                  id="reg-correo"
                  type="email"
                  name="correo"
                  autoComplete="email"
                  list="reg-correos"
                  placeholder="ejemplo@duoc.cl / @gmail.com"
                  value={form.correo}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`form-control bg-dark text-light border-secondary ${
                    (tocados.correo && errores.correo) ? 'is-invalid' : ''
                  }`}
                />
                {(tocados.correo && errores.correo) && <div className="invalid-feedback">{(tocados.correo && errores.correo)}</div>}
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="reg-nombre" className="form-label small">Nombre *</label>
                <input
                  id="reg-nombre"
                  type="text"
                  name="nombre"
                  autoComplete="given-name"
                  value={form.nombre}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`form-control bg-dark text-light border-secondary ${
                    (tocados.nombre && errores.nombre) ? 'is-invalid' : ''
                  }`}
                />
                {(tocados.nombre && errores.nombre) && <div className="invalid-feedback">{(tocados.nombre && errores.nombre)}</div>}
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="reg-apellidos" className="form-label small">Apellidos *</label>
                <input
                  id="reg-apellidos"
                  type="text"
                  name="apellidos"
                  autoComplete="family-name"
                  value={form.apellidos}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`form-control bg-dark text-light border-secondary ${
                    (tocados.apellidos && errores.apellidos) ? 'is-invalid' : ''
                  }`}
                />
                {(tocados.apellidos && errores.apellidos) && <div className="invalid-feedback">{(tocados.apellidos && errores.apellidos)}</div>}
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="reg-password" className="form-label small">Contraseña *</label>
                <input
                  id="reg-password"
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`form-control bg-dark text-light border-secondary ${
                    (tocados.password && errores.password) ? 'is-invalid' : ''
                  }`}
                />
                {(tocados.password && errores.password) && <div className="invalid-feedback">{(tocados.password && errores.password)}</div>}
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="reg-confirmPassword" className="form-label small">Confirmar Contraseña *</label>
                <input
                  id="reg-confirmPassword"
                  type="password"
                  name="confirmPassword"
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`form-control bg-dark text-light border-secondary ${
                    (tocados.confirmPassword && errores.confirmPassword) ? 'is-invalid' : ''
                  }`}
                />
                {(tocados.confirmPassword && errores.confirmPassword) && (
                  <div className="invalid-feedback">{(tocados.confirmPassword && errores.confirmPassword)}</div>
                )}
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="reg-region" className="form-label small">Región *</label>
                <select
                  id="reg-region"
                  name="region"
                  autoComplete="address-level1"
                  value={form.region}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="form-select bg-dark text-light border-secondary"
                >
                  {REGIONES_COMUNAS.map((r) => (
                    <option key={r.nombre} value={r.nombre}>
                      {r.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="reg-comuna" className="form-label small">Comuna *</label>
                <select
                  id="reg-comuna"
                  name="comuna"
                  autoComplete="address-level2"
                  value={form.comuna}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="form-select bg-dark text-light border-secondary"
                >
                  {regionObj.comunas.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12 col-md-8">
                <label htmlFor="reg-calle" className="form-label small">Calle y Número *</label>
                <input
                  id="reg-calle"
                  type="text"
                  name="calle"
                  autoComplete="street-address"
                  maxLength={100}
                  value={form.calle}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`form-control bg-dark text-light border-secondary ${
                    (tocados.calle && errores.calle) ? 'is-invalid' : ''
                  }`}
                />
                {(tocados.calle && errores.calle) && <div className="invalid-feedback">{(tocados.calle && errores.calle)}</div>}
              </div>

              <div className="col-12 col-md-4">
                <label htmlFor="reg-departamento" className="form-label small">Departamento (opcional)</label>
                <input
                  id="reg-departamento"
                  type="text"
                  name="departamento"
                  autoComplete="address-line2"
                  value={form.departamento}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="form-control bg-dark text-light border-secondary"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-success w-100 mt-4">
              Registrar Cuenta
            </button>

            <div className="text-center small mt-3">
              ¿Ya tienes cuenta?{' '}
              <Link to="/login" className="text-success">
                Inicia sesión
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
