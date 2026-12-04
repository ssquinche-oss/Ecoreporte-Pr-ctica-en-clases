import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ReporteItem } from '@/components/ReporteItem';
import { Colores } from '@/constants/colores';
import {
  alternarResuelto,
  CATEGORIAS,
  crearReporte,
  eliminarReporte,
  listarReportes,
  validarReporte,
  type Reporte,
} from '@/db/reportes';
import { obtenerPerfil } from '@/storage/perfil';

export default function Reportes() {
  const db = useSQLiteContext();
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [titulo, setTitulo] = useState('');
  const [barrio, setBarrio] = useState('');
  const [categoria, setCategoria] = useState(CATEGORIAS[0].nombre);
  const [mensajeError, setMensajeError] = useState('');

  const cargar = useCallback(async () => {
    setReportes(await listarReportes(db));
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      cargar();
      obtenerPerfil().then((p) => setBarrio((actual) => actual || p.barrio));
    }, [cargar])
  );

  async function guardar() {
    const datos = { titulo, categoria, barrio };
    const error = validarReporte(datos);
    if (error) {
      setMensajeError(error);
      return;
    }
    await crearReporte(db, datos);
    setTitulo('');
    setMensajeError('');
    await cargar();
  }

  async function resolver(id: number) {
    await alternarResuelto(db, id);
    await cargar();
  }

  async function eliminar(id: number) {
    await eliminarReporte(db, id);
    await cargar();
  }

  return (
    <FlatList
      style={styles.pantalla}
      contentContainerStyle={styles.contenido}
      keyboardShouldPersistTaps="handled"
      data={reportes}
      keyExtractor={(r) => String(r.id)}
      ListHeaderComponent={
        <View style={styles.formulario}>
          <TextInput
            style={styles.input}
            placeholder="Título del reporte"
            placeholderTextColor={Colores.textoSuave}
            value={titulo}
            onChangeText={setTitulo}
          />
          <TextInput
            style={styles.input}
            placeholder="Barrio"
            placeholderTextColor={Colores.textoSuave}
            value={barrio}
            onChangeText={setBarrio}
          />
          <View style={styles.chips}>
            {CATEGORIAS.map((c) => (
              <Pressable
                key={c.nombre}
                onPress={() => setCategoria(c.nombre)}
                style={[styles.chip, categoria === c.nombre && styles.chipActivo]}
              >
                <Text style={{ color: categoria === c.nombre ? '#FFFFFF' : Colores.texto }}>
                  {c.icono} {c.nombre}
                </Text>
              </Pressable>
            ))}
          </View>
          {mensajeError !== '' && <Text style={styles.error}>{mensajeError}</Text>}
          <Pressable style={styles.boton} onPress={guardar}>
            <Text style={styles.botonTexto}>Guardar reporte</Text>
          </Pressable>
        </View>
      }
      renderItem={({ item }) => (
        <ReporteItem
          reporte={item}
          onResolver={() => resolver(item.id)}
          onEliminar={() => eliminar(item.id)}
        />
      )}
      ListEmptyComponent={<Text style={styles.vacio}>Aún no hay reportes.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: Colores.fondo },
  contenido: { padding: 16, gap: 10 },
  formulario: { gap: 10, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 10,
    padding: 12,
    backgroundColor: Colores.tarjeta,
    color: Colores.texto,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colores.borde,
    backgroundColor: Colores.tarjeta,
  },
  chipActivo: { backgroundColor: Colores.primario },
  error: { color: Colores.error },
  boton: { backgroundColor: Colores.primario, padding: 14, borderRadius: 10, alignItems: 'center' },
  botonTexto: { color: '#FFFFFF', fontWeight: 'bold' },
  vacio: { textAlign: 'center', color: Colores.textoSuave },
});