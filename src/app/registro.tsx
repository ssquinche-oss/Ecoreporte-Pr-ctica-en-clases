import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Campo } from '@/components/Campo';
import { Colores } from '@/constants/colores';
import { estilosAuth as estilos } from '@/constants/estilosAuth';
import { useSesion } from '@/context/SesionContext';
import { REGLAS_CONTRASENA, validarRegistro } from '@/seguridad/validacion';

export default function Registro() {
  const { registrar } = useSesion();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [barrio, setBarrio] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [mensajeError, setMensajeError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function crearCuenta() {
    const datos = { nombre, correo, contrasena, confirmacion };
    const error = validarRegistro(datos);
    if (error) {
      setMensajeError(error);
      return;
    }
    setEnviando(true);
    setMensajeError('');
    try {
      await registrar(datos, barrio);
    } catch (e) {
      setMensajeError(e instanceof Error ? e.message : 'No se pudo crear la cuenta.');
      setEnviando(false);
    }
  }

  return (
    <ScrollView
      style={estilos.pantalla}
      contentContainerStyle={estilos.contenido}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={estilos.titulo}>Crear cuenta</Text>

      <Campo etiqueta="Nombre" placeholder="Nombre y Apellido" value={nombre} onChangeText={setNombre} />
      <Campo
        etiqueta="Correo"
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        value={correo}
        onChangeText={setCorreo}
      />
      <Campo etiqueta="Barrio (opcional)" value={barrio} onChangeText={setBarrio} />
      <Campo etiqueta="Contraseña" esContrasena placeholder="Nueva Contraseña" value={contrasena} onChangeText={setContrasena} />

      {/* Requisitos en vivo */}
      <View>
        {REGLAS_CONTRASENA.map((r) => {
          const cumple = r.cumple(contrasena);
          return (
            <Text key={r.texto} style={{ color: cumple ? Colores.exito : Colores.textoSuave }}>
              {cumple ? '✓' : '○'} {r.texto}
            </Text>
          );
        })}
      </View>

      <Campo
        etiqueta="Confirmar contraseña"
        esContrasena
        value={confirmacion}
        onChangeText={setConfirmacion}
      />
      {confirmacion !== '' && confirmacion !== contrasena && (
        <Text style={estilos.error}>Las contraseñas no coinciden.</Text>
      )}

      {mensajeError !== '' && <Text style={estilos.error}>{mensajeError}</Text>}

      <Pressable
        style={[estilos.boton, enviando && estilos.botonDesactivado]}
        disabled={enviando}
        onPress={crearCuenta}
      >
        <Text style={estilos.botonTexto}>{enviando ? 'Creando…' : 'Registrarme'}</Text>
      </Pressable>

      <Link href="/login" style={estilos.enlace}>
        Ya tengo cuenta
      </Link>
    </ScrollView>
  );
}