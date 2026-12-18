import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Spacing } from '../../constants/theme';

import CountDown from '../../components/countdown';
import Header from '../../components/header';
import MatchCard from '../../components/matchCard';
import MatchConditionsCard from '../../components/matchConditionsCard';
import WeatherCard from '../../components/weatherCard';
import type { HourlyWeather } from '../../services/weatherService';

import { deleteUserAccount, logoutUser } from '@/services/authService';
import { useEffect, useState } from 'react';
import type { MatchData } from '../../services/footballService';
import { getNextMatch } from '../../services/footballService';

export default function HomeScreen() {

  const [match, setMatch] = useState<MatchData | null>(null);
  const [loadingMatch, setLoadingMatch] = useState(true);
  const [matchError, setMatchError] = useState(false);
  const [selectedWeather, setSelectedWeather] =
    useState<HourlyWeather | null>(null);

  async function handleLogout() {
    try {
      await logoutUser();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível sair da conta.');
    }
  }

  function handleDeleteAccount() {
    Alert.alert(
      'Excluir minha conta',
      'Tem certeza? Esta ação não poderá ser desfeita.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir conta',
          style: 'destructive',
          onPress: confirmDeleteAccount,
        },
      ]
    );
  }

  async function confirmDeleteAccount() {
    try {
      await deleteUserAccount();

      Alert.alert(
        'Conta excluída',
        'Sua conta foi excluída com sucesso.'
      );
    } catch (error) {
      console.error('Erro ao excluir conta:', error);

      if (error instanceof Error) {
        if (error.message === 'O login com Google foi cancelado.') {
          return;
        }

        if (
          error.message ===
          'É necessário confirmar a senha para excluir a conta.'
        ) {
          Alert.alert(
            'Confirme sua identidade',
            'Entre novamente com e-mail e senha antes de excluir sua conta.'
          );
          return;
        }
      }

      Alert.alert(
        'Não foi possível excluir',
        'Ocorreu um erro ao excluir sua conta. Tente novamente.'
      );
    }
  }

  async function loadMatch() {
    setLoadingMatch(true);
    setMatchError(false);

    try {
        const data = await getNextMatch();
        setMatch(data);
    } catch (error) {
        console.error('Erro ao buscar partida:', error);
        setMatchError(true);
    } finally {
        setLoadingMatch(false);
    }
  }

  useEffect(() => {
    loadMatch();
  }, []);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Header />
          {loadingMatch ? (
              <Text style={{ color: Colors.text }}>Carregando partida...</Text>
          ) : matchError ? (
              <Text style={{ color: Colors.text }}>
                  Não foi possível carregar a partida.
              </Text>
          ) : match ? (
              <MatchCard match={match} />
          ) : null}
          {match && <CountDown gameTime={`${match.date}Z`} />}
          {match && (
              <WeatherCard
                  match={match}
                  onWeatherChange={setSelectedWeather}
              />
          )}

          <MatchConditionsCard weather={selectedWeather} />
          <View style={styles.accountArea}>
            <Text style={styles.accountLabel}>CONTA</Text>
            <Pressable onPress={handleLogout} accessibilityRole="button" style={styles.accountAction}>
              <Text style={styles.accountText}>Sair da conta</Text>
            </Pressable>
            <Pressable onPress={handleDeleteAccount} accessibilityRole="button" style={styles.accountAction}>
              <Text style={styles.accountText}>Excluir minha conta</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.md,
  },
  scrollContent: { paddingTop: 16, paddingBottom: 32 },
  accountArea: { marginTop: 24, borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 16, gap: 6 },
  accountLabel: { color: Colors.textSecondary, fontSize: 10, fontWeight: '700', letterSpacing: 1.5, marginBottom: 5 },
  accountAction: { paddingVertical: 9 },
  accountText: { color: Colors.textSecondary, fontSize: 13 },
  safeArea: {
    flex: 1,
  },
});
