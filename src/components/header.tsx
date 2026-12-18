import {
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { Colors, FontSize } from '../constants/theme';

export default function Header() {
  return (
    <View>
        <Text style={styles.title}>CLIMA DE JOGO</Text>
        <Text style={styles.subtitle}>A previsão da Nação Rubro-Negra</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
  },
  subtitle: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
});

