import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { guardarPerfil, obtenerPerfil, PERFIL_VACIO, validarPerfil, type Perfil } from '@/storage/perfil';

export default function MiPerfil() {
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_VACIO);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    obtenerPerfil().then(setPerfil);
  }, []);

  async function guardar() {
    const error = validarPerfil(perfil);
    if (error) {
      setMensaje(error);
      return;
    }
    await guardarPerfil(perfil);
    setMensaje('Perfil guardado ✓');
  }

  return (
    <View style={styles.pantalla}>
      <TextInput
        style={styles.input}
        placeholder="Nombre"
        placeholderTextColor={Colores.textoSuave}
        value={perfil.nombre}
        onChangeText={(nombre) => setPerfil({ ...perfil, nombre })}
      />
      <TextInput
        style={styles.input}
        placeholder="Barrio"
        placeholderTextColor={Colores.textoSuave}
        value={perfil.barrio}
        onChangeText={(barrio) => setPerfil({ ...perfil, barrio })}
      />
      <TextInput
        style={styles.input}
        placeholder="Correo (opcional)"
        placeholderTextColor={Colores.textoSuave}
        keyboardType="email-address"
        autoCapitalize="none"
        value={perfil.correo}
        onChangeText={(correo) => setPerfil({ ...perfil, correo })}
      />
      {mensaje !== '' && <Text style={styles.mensaje}>{mensaje}</Text>}
      <Pressable style={styles.boton} onPress={guardar}>
        <Text style={styles.botonTexto}>Guardar perfil</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, padding: 16, gap: 10, backgroundColor: Colores.fondo },
  input: {
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 10,
    padding: 12,
    backgroundColor: Colores.tarjeta,
    color: Colores.texto,
  },
  mensaje: { color: Colores.texto },
  boton: { backgroundColor: Colores.primario, padding: 14, borderRadius: 10, alignItems: 'center' },
  botonTexto: { color: '#FFFFFF', fontWeight: 'bold' },
});