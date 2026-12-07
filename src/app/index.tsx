import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ReporteItem } from '@/components/ReporteItem';
import { Colores } from '@/constants/colores';
import {
  cambiarEstado,
  CATEGORIAS,
  crearReporte,
  eliminarReporte,
  listarPorCategoria,
  listarReportes,
  validarReporte,
  type Categoria,
  type Reporte,
} from '@/db/reportes';
import { obtenerPerfil } from '@/storage/perfil';

export default function Reportes() {
  const db = useSQLiteContext();
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [titulo, setTitulo] = useState('');
  const [barrio, setBarrio] = useState('');
  const [categoria, setCategoria] = useState<Categoria>('basura');
  const [mensajeError, setMensajeError] = useState('');
  const [filtro, setFiltro] = useState<Categoria | null>(null);
  const [otroTexto, setOtroTexto] = useState('');

  const cargar = useCallback(async () => {
    setReportes(filtro ? await listarPorCategoria(db, filtro) : await listarReportes(db));
  }, [db, filtro]);

  useFocusEffect(
    useCallback(() => {
      cargar();
      obtenerPerfil().then((p) => setBarrio((actual) => actual || p.barrio));
    }, [cargar])
  );

  async function guardar() {
  if (categoria === 'otro' && otroTexto.trim() === '') {
    setMensajeError('Escribe cuál es la categoría "Otro".');
    return;
  }
  const tituloFinal = categoria === 'otro' ? `Otro: ${otroTexto.trim()} - ${titulo}` : titulo;
  const datos = { titulo: tituloFinal, categoria, barrio };
  const error = validarReporte(datos);
  if (error) {
    setMensajeError(error);
    return;
  }
  await crearReporte(db, datos);
  setTitulo('');
  setOtroTexto('');
  setMensajeError('');
  await cargar();
}

  async function resolver(r: Reporte) {
    await cambiarEstado(db, r.id, !r.resuelto);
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
                key={c.valor}
                onPress={() => setCategoria(c.valor)}
                style={[styles.chip, categoria === c.valor && styles.chipActivo]}
              >
                <Text style={{ color: categoria === c.valor ? '#FFFFFF' : Colores.texto }}>
                  {c.icono} {c.etiqueta}
                </Text>
              </Pressable>
            ))}
          </View>
          
          {categoria === 'otro' && (
            <TextInput
              style={styles.input}
              placeholder="Otro: escribe cuál es la categoría"
              placeholderTextColor={Colores.textoSuave}
              value={otroTexto}
              onChangeText={setOtroTexto}
            />
          )}

          {mensajeError !== '' && <Text style={styles.error}>{mensajeError}</Text>}
          <Pressable style={styles.boton} onPress={guardar}>
            <Text style={styles.botonTexto}>Guardar reporte</Text>
          </Pressable>

          <View style={styles.chips}>
            <Pressable
              onPress={() => setFiltro(null)}
              style={[styles.chip, filtro === null && styles.chipActivo]}
            >
              <Text style={{ color: filtro === null ? '#FFFFFF' : Colores.texto }}>Todas</Text>
            </Pressable>
            {CATEGORIAS.map((c) => (
              <Pressable
                key={'filtro-' + c.valor}
                onPress={() => setFiltro(c.valor)}
                style={[styles.chip, filtro === c.valor && styles.chipActivo]}
              >
                <Text style={{ color: filtro === c.valor ? '#FFFFFF' : Colores.texto }}>
                  {c.icono} {c.etiqueta}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      }
      renderItem={({ item }) => (
        <ReporteItem
          reporte={item}
          onResolver={() => resolver(item)}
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