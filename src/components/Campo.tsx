import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { Colores } from '@/constants/colores';

type Props = TextInputProps & {
  etiqueta: string;
  esContrasena?: boolean;
};

export function Campo({ etiqueta, esContrasena = false, ...props }: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.grupo}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <View style={styles.caja}>
        <TextInput
          style={styles.input}
          placeholderTextColor={Colores.textoSuave}
          accessibilityLabel={etiqueta}
          secureTextEntry={esContrasena && !visible}
          autoCapitalize={esContrasena ? 'none' : props.autoCapitalize}
          autoCorrect={false}
          {...props}
        />
        {esContrasena && (
          <Pressable onPress={() => setVisible(!visible)} style={styles.ver}>
            <Text style={styles.verTexto}>{visible ? 'Ocultar' : 'Mostrar'}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { gap: 4 },
  etiqueta: { color: Colores.texto, fontWeight: '600' },
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 10,
    backgroundColor: Colores.tarjeta,
  },
  input: { flex: 1, padding: 12, color: Colores.texto },
  ver: { paddingHorizontal: 12, paddingVertical: 8 },
  verTexto: { color: Colores.primario, fontWeight: '600' },
});