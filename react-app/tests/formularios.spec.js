// tests/formularios.spec.js
// Pruebas de formularios: etiquetas asociadas, autocompletar, sugerencias,
// mensajes de error en tiempo real y manipulación del DOM.
import { render, fireEvent, cleanup, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../src/context/AuthContext.jsx';
import { CartProvider } from '../src/context/CartContext.jsx';
import Login from '../src/pages/Login.jsx';
import Registro from '../src/pages/Registro.jsx';
import Contacto from '../src/pages/Contacto.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const montar = (ui) =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <CartProvider>{ui}</CartProvider>
      </AuthProvider>
    </MemoryRouter>
  );

const escribir = (el, valor) => fireEvent.change(el, { target: { value: valor } });

describe('Formularios', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  describe('Login', () => {
    it('asocia cada label con su campo (htmlFor/id)', () => {
      const { getByLabelText } = montar(<Login />);
      expect(getByLabelText(/Correo Electrónico/).id).toBe('login-correo');
      expect(getByLabelText(/Contraseña/).id).toBe('login-password');
    });

    it('define autocomplete para correo y contraseña', () => {
      const { getByLabelText } = montar(<Login />);
      expect(getByLabelText(/Correo Electrónico/).getAttribute('autocomplete')).toBe('username');
      expect(getByLabelText(/Contraseña/).getAttribute('autocomplete')).toBe('current-password');
    });

    it('ofrece sugerencias de correo con datalist', () => {
      const { getByLabelText, container } = montar(<Login />);
      const lista = getByLabelText(/Correo Electrónico/).getAttribute('list');
      const opciones = container.querySelectorAll(`#${lista} option`);
      expect(opciones.length).toBe(3);
    });

    it('muestra un error claro si el correo no es válido y no envía', () => {
      const { getByLabelText, getByRole, container } = montar(<Login />);
      escribir(getByLabelText(/Correo Electrónico/), 'alguien@hotmail.com');
      escribir(getByLabelText(/Contraseña/), 'abcd');
      fireEvent.submit(container.querySelector('form'));
      expect(getByRole('alert').textContent).toContain('correo válido');
    });

    it('valida el largo de la contraseña (4 a 10)', () => {
      const { getByLabelText, getByRole, container } = montar(<Login />);
      escribir(getByLabelText(/Correo Electrónico/), 'pedro@duoc.cl');
      escribir(getByLabelText(/Contraseña/), 'abc');
      fireEvent.submit(container.querySelector('form'));
      expect(getByRole('alert').textContent).toContain('entre 4 y 10');
    });

    it('el acceso rápido rellena los campos', () => {
      const { getByLabelText, getByText } = montar(<Login />);
      fireEvent.click(getByText('Vendedor'));
      expect(getByLabelText(/Correo Electrónico/).value).toBe('vendedor@duoc.cl');
      expect(getByLabelText(/Contraseña/).value).toBe('vende123');
    });
  });

  describe('Registro', () => {
    it('todos los campos tienen label asociado', () => {
      const { container } = montar(<Registro />);
      const controles = container.querySelectorAll('input, select');
      expect(controles.length).toBe(10);
      controles.forEach((c) => {
        expect(c.id).toBeTruthy();
        expect(container.querySelector(`label[for="${c.id}"]`)).not.toBeNull();
      });
    });

    it('define autocomplete en los campos de datos personales', () => {
      const { getByLabelText } = montar(<Registro />);
      expect(getByLabelText(/^Nombre/).getAttribute('autocomplete')).toBe('given-name');
      expect(getByLabelText(/^Apellidos/).getAttribute('autocomplete')).toBe('family-name');
      expect(getByLabelText(/^Correo/).getAttribute('autocomplete')).toBe('email');
      expect(getByLabelText(/^Contraseña/).getAttribute('autocomplete')).toBe('new-password');
    });

    it('sugiere dominios permitidos mientras se escribe el correo', () => {
      const { getByLabelText, container } = montar(<Registro />);
      escribir(getByLabelText(/^Correo/), 'nicolas');
      const valores = [...container.querySelectorAll('#reg-correos option')].map((o) => o.value);
      expect(valores).toEqual([
        'nicolas@duoc.cl',
        'nicolas@profesor.duoc.cl',
        'nicolas@gmail.com',
      ]);
    });

    it('muestra el error del RUN al salir del campo (tiempo real)', () => {
      const { getByLabelText, container } = montar(<Registro />);
      expect(container.querySelector('.invalid-feedback')).toBeNull();
      const run = getByLabelText(/^RUN/);
      escribir(run, '123');
      fireEvent.blur(run);
      expect(run.classList.contains('is-invalid')).toBeTrue();
      expect(container.querySelector('.invalid-feedback').textContent).toContain('RUN inválido');
    });

    it('quita el error cuando el RUN se corrige', () => {
      const { getByLabelText, container } = montar(<Registro />);
      const run = getByLabelText(/^RUN/);
      escribir(run, '123');
      fireEvent.blur(run);
      escribir(run, '190110222');
      expect(run.classList.contains('is-invalid')).toBeFalse();
      expect(container.querySelector('.invalid-feedback')).toBeNull();
    });

    it('avisa si las contraseñas no coinciden', () => {
      const { getByLabelText, container } = montar(<Registro />);
      escribir(getByLabelText(/^Contraseña/), 'abcd');
      const confirmar = getByLabelText(/^Confirmar/);
      escribir(confirmar, 'zzzz');
      fireEvent.blur(confirmar);
      expect(container.textContent).toContain('no coinciden');
    });

    it('al enviar vacío muestra errores en los campos obligatorios y no registra', () => {
      const { container } = montar(<Registro />);
      fireEvent.submit(container.querySelector('form'));
      expect(container.querySelectorAll('.invalid-feedback').length).toBeGreaterThanOrEqual(5);
    });

    it('la comuna depende de la región elegida (manipulación del DOM)', () => {
      const { getByLabelText } = montar(<Registro />);
      const region = getByLabelText(/^Región/);
      const comuna = getByLabelText(/^Comuna/);
      const antes = [...comuna.options].map((o) => o.value);
      const otra = [...region.options].find((o) => o.value !== region.value).value;
      fireEvent.change(region, { target: { value: otra } });
      const despues = [...getByLabelText(/^Comuna/).options].map((o) => o.value);
      expect(despues).not.toEqual(antes);
      expect(despues.length).toBeGreaterThan(0);
    });
  });

  describe('Contacto', () => {
    it('asocia labels y define autocomplete', () => {
      const { getByLabelText } = montar(<Contacto />);
      expect(getByLabelText(/Nombre Completo/).getAttribute('autocomplete')).toBe('name');
      expect(getByLabelText(/Correo Electrónico/).getAttribute('autocomplete')).toBe('email');
      expect(getByLabelText(/Comentario/).tagName).toBe('TEXTAREA');
    });

    it('valida campos vacíos al enviar y muestra cada mensaje junto a su campo', () => {
      const { container } = montar(<Contacto />);
      fireEvent.submit(container.querySelector('form'));
      const msgs = [...container.querySelectorAll('.invalid-feedback, .text-danger')].map((m) => m.textContent);
      expect(msgs.some((m) => m.includes('nombre es obligatorio'))).toBeTrue();
      expect(msgs.some((m) => m.includes('Dominio no permitido'))).toBeTrue();
      expect(msgs.some((m) => m.includes('comentario es obligatorio'))).toBeTrue();
    });

    it('rechaza dominios no permitidos y lo informa en tiempo real', () => {
      const { getByLabelText, container } = montar(<Contacto />);
      const correo = getByLabelText(/Correo Electrónico/);
      escribir(correo, 'x@yahoo.com');
      fireEvent.blur(correo);
      expect(container.textContent).toContain('Dominio no permitido');
    });

    it('cuenta los caracteres del comentario', () => {
      const { getByLabelText, container } = montar(<Contacto />);
      escribir(getByLabelText(/Comentario/), 'hola');
      expect(container.textContent).toContain('4 / 500');
    });

    it('con datos válidos muestra el éxito y limpia el formulario', async () => {
      const { getByLabelText, container } = montar(<Contacto />);
      escribir(getByLabelText(/Nombre Completo/), 'Ana Pérez');
      escribir(getByLabelText(/Correo Electrónico/), 'ana@gmail.com');
      escribir(getByLabelText(/Comentario/), 'Consulta de prueba');
      await act(async () => fireEvent.submit(container.querySelector('form')));
      expect(container.querySelector('.alert-success')).not.toBeNull();
      expect(getByLabelText(/Nombre Completo/).value).toBe('');
    });
  });
});
