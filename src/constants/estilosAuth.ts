import { StyleSheet } from 'react-native';

import { Colores } from '@/constants/colores';

// Estilos compartidos por login, registro y perfil
export const estilosAuth = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: Colores.fondo },
  contenido: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 12 },
  titulo: { fontSize: 28, fontWeight: 'bold', color: Colores.primario, textAlign: 'center' },
  subtitulo: { color: Colores.textoSuave, textAlign: 'center' },
  error: { color: Colores.error },
  boton: { backgroundColor: Colores.primario, padding: 14, borderRadius: 10, alignItems: 'center' },
  botonDesactivado: { opacity: 0.5 },
  botonTexto: { color: '#FFFFFF', fontWeight: 'bold' },
  enlace: { color: Colores.primario, textAlign: 'center', fontWeight: '600', padding: 8 },
});