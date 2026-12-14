export default function Nosotros() {
  const equipo = [
    {
      inicial: 'N',
      nombre: 'Nicolás Morales',
      rol: 'Backend & Base de Datos',
      desc: 'Responsable del backend base: entidades, servicios, controladores CRUD, datos de prueba y pruebas unitarias en Spring Boot.',
    },
    {
      inicial: 'E',
      nombre: 'Exequiel Romero',
      rol: 'Seguridad & Sesión',
      desc: 'Responsable del JWT en el backend, la renovación automática del token, la sesión persistente y las rutas protegidas por rol.',
    },
    {
      inicial: 'J',
      nombre: 'Javier Tapia',
      rol: 'Integración & Panel Admin',
      desc: 'Responsable de conectar la tienda, el carrito, el checkout y el panel de administración con la API REST.',
    },
  ];

  return (
    <div>
      <section className="card bg-secondary bg-opacity-10 border-secondary text-light p-5 text-center mb-5">
        <h1 className="h3 fw-bold text-success mb-3">Nuestra Historia</h1>
        <p className="text-secondary mx-auto mb-0" style={{ maxWidth: '720px' }}>
          Somos una plataforma creada por y para jugadores. Buscamos ofrecer el mejor catálogo de
          videojuegos digitales con una experiencia rápida, segura e intuitiva, desarrollada con
          React y Bootstrap para DSY1104.
        </p>
      </section>

      <section className="mb-5" aria-labelledby="nosotros-video">
        <h2 id="nosotros-video" className="h4 fw-bold text-success mb-3">Conoce Omega Titanio</h2>
        <div className="ratio ratio-16x9 border border-secondary rounded overflow-hidden">
          {/* Video propio servido desde public/assets/video (HTML5 <video> embebido) */}
          <video
            controls
            preload="metadata"
            playsInline
            title="Video de presentación de Omega Titanio"
            className="bg-black"
          >
            <source src="/assets/video/VideoFullstack.mp4" type="video/mp4" />
            Tu navegador no soporta la reproducción de video.
          </video>
        </div>
      </section>

      <section aria-labelledby="nosotros-equipo">
      <h2 id="nosotros-equipo" className="h4 fw-bold text-success mb-4">El Equipo Desarrollador</h2>
      <div className="row g-4">
        {equipo.map((m) => (
          <div className="col-12 col-md-4" key={m.nombre}>
            <div className="card bg-secondary bg-opacity-10 border-secondary text-light p-4 text-center h-100">
              <div
                className="rounded-circle bg-success text-dark fw-bold d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{ width: '70px', height: '70px', fontSize: '1.5rem' }}
              >
                {m.inicial}
              </div>
              <h5 className="fw-bold mb-1">{m.nombre}</h5>
              <small className="text-success d-block mb-2">{m.rol}</small>
              <p className="text-secondary small mb-0">{m.desc}</p>
            </div>
          </div>
        ))}
      </div>
      </section>
    </div>
  );
}
