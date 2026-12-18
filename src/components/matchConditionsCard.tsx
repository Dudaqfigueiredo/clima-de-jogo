import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { HourlyWeather } from '../services/weatherService';
import { Colors, Radius, Spacing } from '../constants/theme';

function describe(weather: HourlyWeather) {
  const heat = weather.apparent >= 32
    ? 'Sensação de calor intenso; vale reforçar a hidratação.'
    : weather.apparent >= 26
      ? 'Sensação de calor; prefira roupas leves e mantenha a hidratação.'
      : 'Temperatura aparente amena para acompanhar a partida.';
  const rain = weather.precipitation >= 60
    ? 'Chance elevada de chuva. Considere levar capa de chuva.'
    : weather.precipitation >= 30
      ? 'Há possibilidade de chuva. Uma capa pode ser útil.'
      : 'Chance de chuva baixa no horário selecionado.';
  const wind = weather.wind >= 40
    ? 'Vento forte previsto.'
    : weather.wind >= 20
      ? 'Vento moderado previsto.'
      : 'Vento fraco previsto.';
  return `${heat} ${rain} ${wind}`;
}

export default function MatchConditionsCard({ weather }: { weather: HourlyWeather | null }) {
  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <Text style={styles.title}>Condições para a partida</Text>
        {weather && <Text style={styles.hour}>{weather.time.slice(11, 16)}</Text>}
      </View>
      {weather ? (
        <>
          <View style={styles.metrics}>
            <View style={styles.metric}>
              <Ionicons name="thermometer-outline" size={23} color={Colors.textSecondary} />
              <Text style={styles.value}>{weather.apparent.toFixed(1)}°</Text>
              <Text style={styles.caption}>Sensação</Text>
            </View>
            <View style={styles.metric}>
              <Ionicons name="water-outline" size={23} color={Colors.textSecondary} />
              <Text style={styles.value}>{weather.precipitation}%</Text>
              <Text style={styles.caption}>Chuva</Text>
            </View>
            <View style={styles.metric}>
              <Ionicons name="flag-outline" size={23} color={Colors.textSecondary} />
              <Text style={styles.value}>{weather.wind.toFixed(1)}</Text>
              <Text style={styles.caption}>Vento km/h</Text>
            </View>
          </View>
          <Text style={styles.summary}>{describe(weather)}</Text>
        </>
      ) : (
        <Text style={styles.placeholder}>Aguardando os dados da previsão.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: Radius.lg, marginTop: Spacing.md, gap: Spacing.md },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: Colors.text, fontSize: 16, fontWeight: '700' },
  hour: { color: Colors.textSecondary, fontSize: 12 },
  metrics: { flexDirection: 'row', gap: 8 },
  metric: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: Colors.surfaceRaised, borderRadius: Radius.md, paddingVertical: 16, paddingHorizontal: 4 },
  value: { color: Colors.text, fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] },
  caption: { color: Colors.textSecondary, fontSize: 11, textAlign: 'center' },
  summary: { color: Colors.textSecondary, fontSize: 13, lineHeight: 20 },
  placeholder: { color: Colors.textSecondary, fontSize: 13 },
});
