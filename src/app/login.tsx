import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text } from 'react-native';

import { Campo } from '@/components/Campo';
import { estilosAuth as estilos } from '@/constants/estilosAuth';
import { useSesion } from '@/context/SesionContext';
import { validarLogin } from '@/seguridad/validacion';

export default function Login() {
  const { iniciarSesion, bloqueadoHasta } = useSesion();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [mensajeError, setMensajeError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [ahora, setAhora] = useState(() => Date.now());

  // Cuenta regresiva: actualiza la hora cada medio segundo mientras dure el bloqueo
  useEffect(() => {
    if (!bloqueadoHasta) return;
    const intervalo = setInterval(() => setAhora(Date.now()), 500);
    return () => clearInterval(intervalo);
  }, [bloqueadoHasta]);

  const segundos = bloqueadoHasta ? Math.max(0, Math.ceil((bloqueadoHasta - ahora) / 1000)) : 0;
  const bloqueado = segundos > 0;
  // El aviso de bloqueo se reemplaza por la cuenta regresiva y desaparece al terminar
  const aviso = bloqueado
    ? `Demasiados intentos. Espera ${segundos} s.`
    : mensajeError.startsWith('Demasiados') ? '' : mensajeError;

  async function entrar() {
    const error = validarLogin(correo, contrasena);
    if (error) {
      setMensajeError(error);
      return;
    }
    setEnviando(true);
    setMensajeError('');
    try {
      await iniciarSesion(correo, contrasena);
    } catch (e) {
      setAhora(Date.now());
      setMensajeError(e instanceof Error ? e.message : 'No se pudo iniciar sesión.');
      setEnviando(false);
    }
  }

  return (
    <ScrollView
      style={estilos.pantalla}
      contentContainerStyle={estilos.contenido}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={estilos.titulo}>🌱 EcoReporte</Text>
      <Text style={estilos.subtitulo}>Inicia sesión para ver tus reportes</Text>

      <Campo
        etiqueta="Correo"
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        value={correo}
        onChangeText={setCorreo}
      />
      <Campo
        etiqueta="Contraseña"
        placeholder="Su Contraseña"
        esContrasena
        value={contrasena}
        onChangeText={setContrasena}
        onSubmitEditing={() => !bloqueado && !enviando && entrar()}
      />

      {aviso !== '' && <Text style={estilos.error}>{aviso}</Text>}

      <Pressable
        style={[estilos.boton, (bloqueado || enviando) && estilos.botonDesactivado]}
        disabled={bloqueado || enviando}
        onPress={entrar}
      >
        <Text style={estilos.botonTexto}>{enviando ? 'Entrando…' : 'Iniciar sesión'}</Text>
      </Pressable>

      <Link href="/registro" style={estilos.enlace}>
        ¿No tienes cuenta? Regístrate
      </Link>
    </ScrollView>
  );
}