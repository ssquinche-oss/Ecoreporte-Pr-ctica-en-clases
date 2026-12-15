import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import { guardarPerfil, obtenerPerfil, validarPerfil } from '@/storage/perfil';

export default function PerfilPantalla() {
  const { usuario } = useSesion();
  const usuarioId = usuario?.id ?? 0;
  const [barrio, setBarrio] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [esError, setEsError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      obtenerPerfil(usuarioId).then((p) => setBarrio(p.barrio));
    }, [usuarioId])
  );

  async function guardar() {
    const perfil = { barrio };
    const error = validarPerfil(perfil);
    if (error) {
      setEsError(true);
      setMensaje(error);
      return;
    }
    await guardarPerfil(usuarioId, perfil);
    setEsError(false);
    setMensaje('Perfil guardado.');
  }

  return (
    <View style={styles.pantalla}>
      <Text style={styles.etiqueta}>Mi barrio</Text>
      <TextInput
        style={styles.input}
        placeholder="Barrio"
        placeholderTextColor={Colores.textoSuave}
        value={barrio}
        onChangeText={setBarrio}
      />
      {mensaje !== '' && (
        <Text style={{ color: esError ? Colores.error : Colores.texto }}>{mensaje}</Text>
      )}
      <Pressable style={styles.boton} onPress={guardar}>
        <Text style={styles.botonTexto}>Guardar perfil</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: Colores.fondo, padding: 16, gap: 10 },
  etiqueta: { color: Colores.texto, fontWeight: 'bold' },
  input: {
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 10,
    padding: 12,
    backgroundColor: Colores.tarjeta,
    color: Colores.texto,
  },
  boton: { backgroundColor: Colores.primario, padding: 14, borderRadius: 10, alignItems: 'center' },
  botonTexto: { color: '#FFFFFF', fontWeight: 'bold' },
});