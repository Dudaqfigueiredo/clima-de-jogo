import { useFocusEffect } from 'expo-router';
import { doc, getDoc, runTransaction, serverTimestamp, Timestamp } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';


import { db } from '../../config/firebase';
import { Colors } from '../../constants/theme';
import {
  getMatchResult,
  getNextMatch,
  getRecentMatches,
  type MatchData,
  type MatchResult,
} from '../../services/footballService';
import {
  getPrediction,
  savePrediction,
} from '../../services/predictionService';

const THEME = {
  background: Colors.background,
  card: Colors.surface,
  cardSecondary: Colors.surfaceRaised,
  red: Colors.primary,
  redDark: Colors.primaryPressed,
  white: Colors.text,
  muted: Colors.textSecondary,
  border: Colors.border,
  gold: Colors.textSecondary,
  green: Colors.textSecondary,
};

function formatMatchDate(date: Date) {
  return date.toLocaleDateString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatMatchTime(date: Date) {
  return date.toLocaleTimeString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatOpeningDate(date: Date) {
  return date.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const TestResult = { homeScore: 3, awayScore: 0 };
const Test = false;

export default function BolaoScreen() {

  // teste do bolão aberto
  //const TestDate: number | null = new Date('2026-11-27T16:00:00-03:00').getTime();
  // teste do bolao urante a partida
  //const TestDate: number | null = new Date('2026-11-29T16:01:00-03:00').getTime();
  // teste do bolão depois da partida
  //const TestDate: number | null = new Date('2026-12-01T19:00:00-03:00').getTime();

  // horário real
  const TestDate: number | null = null;

  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [saving, setSaving] = useState(false);

  const [match, setMatch] = useState<MatchData | null>(null);
  const [loadingMatch, setLoadingMatch] = useState(true);
  const [matchError, setMatchError] = useState(false);
  const [matchRegistered, setMatchRegistered] = useState(false);

  const [loadingPrediction, setLoadingPrediction] = useState(false);
  const [predictionError, setPredictionError] = useState(false);
  const [hasPrediction, setHasPrediction] = useState(false);


  const [savedPrediction, setSavedPrediction] = useState<{
    homeScore: number;
    awayScore: number;
  } | null>(null);

  const [kickoffAt, setKickoffAt] = useState<Date | null>(null);
  const [loadingKickoff, setLoadingKickoff] = useState(true);
  const [kickoffError, setKickoffError] = useState(false);

  const [now, setNow] = useState(TestDate ?? Date.now());

  const kickoffTime = kickoffAt?.getTime() ?? 0;
  const openingTime = kickoffTime - 48 * 60 * 60 * 1000;

  const bolaoOpen =
    kickoffAt !== null &&
    now >= openingTime &&
    now < kickoffTime;

  const bolaoNotStarted =
    kickoffAt !== null && now < openingTime;

  const matchEndTime = kickoffTime + 2 * 60 * 60 * 1000;

  const bolaoInProgress =
    kickoffAt !== null &&
    now >= kickoffTime &&
    now < matchEndTime;

  const bolaoFinished =
    kickoffAt !== null &&
    now >= matchEndTime;

  const [lastAssessment, setLastAssessment] = useState<{
    match: MatchData;
    prediction: { homeScore: number; awayScore: number };
    result: MatchResult;
  } | null>(null);
  const [checkingLastResult, setCheckingLastResult] = useState(false);

  const displayPrediction = Test
    ? savedPrediction
    : lastAssessment?.prediction ?? null;

  const displayResult = Test
    ? bolaoFinished ? TestResult : null
    : lastAssessment?.result ?? null;

  const myResult: 'exact' | 'winner' | 'wrong' | null = (() => {
    if (!displayPrediction || !displayResult) return null;

    if (
      displayPrediction.homeScore === displayResult.homeScore &&
      displayPrediction.awayScore === displayResult.awayScore
    ) {
      return 'exact';
    }

    const predictedOutcome = Math.sign(
      displayPrediction.homeScore - displayPrediction.awayScore
    );

    const actualOutcome = Math.sign(
      displayResult.homeScore - displayResult.awayScore
    );

    return predictedOutcome === actualOutcome ? 'winner' : 'wrong';
  })();

  const resultMessage = {
    exact: {
      icon: '🏆',
      title: 'Você acertou o placar!',
      description: 'Palpite perfeito! Você cravou o placar exato.',
      color: '#FFD166',
    },
    winner: {
      icon: '⚽',
      title: 'Você acertou o resultado!',
      description: 'Boa! Você acertou o vencedor ou o empate, mas não o placar exato.',
      color: '#4ADE80',
    },
    wrong: {
      icon: '🏁',
      title: 'Não foi dessa vez!',
      description: 'O futebol surpreende. Na próxima partida tem mais!',
      color: '#F87171',
    },
  } as const;

  const isLoading =
    loadingMatch ||
    loadingKickoff ||
    loadingPrediction;

  const scoreDisabled =
    !match ||
    !matchRegistered ||
    isLoading ||
    saving ||
    matchError ||
    kickoffError ||
    predictionError ||
    !bolaoOpen;


  function changeScore(team: 'home' | 'away', amount: number) {
    if (team === 'home') {
      setHomeScore(current =>
        Math.max(0, Math.min(20, current + amount))
      );
    } else {
      setAwayScore(current =>
        Math.max(0, Math.min(20, current + amount))
      );
    }
  }

  async function handleSavePrediction() {
    if (scoreDisabled || !match) {
      return;
    }

    setSaving(true);

    try {
      await savePrediction({
        matchId: match.id,
        homeScore,
        awayScore,
      });

      setSavedPrediction({ homeScore, awayScore });
      setHasPrediction(true);

      Alert.alert(
        'Palpite salvo',
        'Seu placar foi registrado no Bolão da Nação.'
      );
    } catch (error) {
      console.error('Erro ao salvar palpite:', error);

      Alert.alert(
        'Não foi possível salvar',
        'O período de palpites pode estar fechado ou ocorreu um erro de conexão. Tente novamente.'
      );
    } finally {
      setSaving(false);
    }
  }

  useFocusEffect(useCallback(() => {
    let active = true;

    async function loadMatch() {
      setLoadingMatch(true);
      setMatchError(false);
      try {
        const data = await getNextMatch();

        if (active) {
          setMatch(data);

          if (!data) {
            setMatchError(true);
          }
        }
      } catch (error) {
        console.error('Erro ao consultar partida:', error);

        if (active) {
          setMatchError(true);
        }
      } finally {
        if (active) {
          setLoadingMatch(false);
        }
      }
    }

    loadMatch();

    return () => {
      active = false;
    };
  }, []));

  useEffect(() => {
    if (!match) {
      setLoadingPrediction(false);
      return;
    }

    const matchId = match.id;
    let active = true;

    async function loadPrediction() {
      setLoadingPrediction(true);
      setPredictionError(false);
      setHasPrediction(false);
      setSavedPrediction(null);

      try {
        const prediction = await getPrediction(matchId);

        if (!active) return;

        setHomeScore(prediction?.homeScore ?? 0);
        setAwayScore(prediction?.awayScore ?? 0);
        setHasPrediction(prediction !== null);
        setSavedPrediction(prediction);
      } catch (error) {
        console.error('Erro ao buscar palpite:', error);

        if (active) {
          setPredictionError(true);
        }
      } finally {
        if (active) {
          setLoadingPrediction(false);
        }
      }
    }

    loadPrediction();

    return () => {
      active = false;
    };
  }, [match?.id]);

  useEffect(() => {
    if (!match) {
      setKickoffAt(null);
      setMatchRegistered(false);
      setLoadingKickoff(false);
      return;
    }

    const matchId = match.id;
    const matchData = match;
    let active = true;

    async function loadKickoff() {
      setLoadingKickoff(true);
      setKickoffError(false);
      setMatchRegistered(false);
      setKickoffAt(null);

      try {
        const reference = doc(db, 'matches', matchId);
        let snapshot = await getDoc(reference);

        if (!snapshot.exists()) {
          const dateText = matchData.date;
          const kickoff = new Date(
            /(?:Z|[+-]\d{2}:\d{2})$/.test(dateText)
              ? dateText
              : `${dateText}Z`
          );

          if (!Number.isFinite(kickoff.getTime())) {
            throw new Error('Data da partida inválida.');
          }

          await runTransaction(db, async (transaction) => {
            const existing = await transaction.get(reference);
            if (!existing.exists()) {
              transaction.set(reference, {
                homeTeam: matchData.homeTeam,
                awayTeam: matchData.awayTeam,
                stadium: matchData.stadium ?? null,
                league: matchData.league ?? null,
                kickoffAt: Timestamp.fromDate(kickoff),
                status: 'scheduled',
                createdAt: serverTimestamp(),
              });
            }
          });
          snapshot = await getDoc(reference);
        }

        if (!snapshot.exists()) {
          throw new Error('Não foi possível cadastrar a partida.');
        }

        const timestamp = snapshot.data().kickoffAt;
        if (!(timestamp instanceof Timestamp)) {
          throw new Error('Horário inválido no Firestore.');
        }

        if (active) {
          setKickoffAt(timestamp.toDate());
          setMatchRegistered(true);
        }
      } catch (error) {
        console.error('Erro ao buscar ou cadastrar partida:', error);
        if (active) {
          setKickoffError(true);
          setMatchRegistered(false);
        }
      } finally {
        if (active) setLoadingKickoff(false);
      }
    }

    loadKickoff();
    return () => { active = false; };
  }, [match?.id]);

  useEffect(() => {
    if (TestDate !== null) {
      setNow(TestDate);
      return;
    }

    setNow(Date.now());

    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [TestDate]);

  useFocusEffect(useCallback(() => {
    let active = true;

    async function loadLastAssessment() {
      setCheckingLastResult(true);
      setLastAssessment(null);

      try {
        const recentMatches = await getRecentMatches();

        for (const recentMatch of recentMatches) {
          const prediction = await getPrediction(recentMatch.id);
          if (!active) return;
          if (!prediction) continue;

          const result = await getMatchResult(recentMatch.id);
          if (!active) return;

          if (result?.finished) {
            setLastAssessment({ match: recentMatch, prediction, result });
          }

          break;
        }
      } catch (error) {
        console.error('Erro ao consultar resultado anterior:', error);
      } finally {
        if (active) setCheckingLastResult(false);
      }
    }

    loadLastAssessment();
    return () => { active = false; };
  }, []));

  function getStatus() {
    if (isLoading) {
      return {
        icon: '',
        title: 'Preparando o bolão',
        description: 'Estamos verificando a partida e seus palpites.',
        color: THEME.muted,
      };
    }

    if (matchError || kickoffError || predictionError || !match) {
      return {
        icon: '',
        title: 'Não foi possível carregar',
        description: 'Verifique sua conexão e tente abrir a tela novamente.',
        color: THEME.gold,
      };
    }

    if (!matchRegistered) {
      return {
        icon: '',
        title: 'Palpites indisponíveis',
        description: 'Não foi possível confirmar o jogo no servidor.',
        color: THEME.muted,
      };
    }

    if (bolaoNotStarted) {
      return {
        icon: '',
        title: 'Bolão ainda fechado',
        description: `Os palpites abrem em ${formatOpeningDate(
          new Date(openingTime)
        )}.`,
        color: THEME.gold,
      };
    }

    if (bolaoInProgress) {
      return {
        icon: '⚽',
        title: 'Palpites encerrados',
        description:
          'O jogo já começou. Aguarde a confirmação do resultado oficial para conferir seu palpite.',
        color: '#FFD166',
      };
    }

    if (bolaoFinished) {
      return {
        icon: '🏁',
        title: 'Aguardando confirmação do resultado',
        description:
          'Os palpites estão encerrados. A avaliação aparece quando a API confirmar o fim da partida.',
        color: THEME.muted,
      };
    }

    if (bolaoOpen) {
      return {
        icon: '',
        title: 'Bolão aberto!',
        description: 'Escolha seu placar antes do início da partida.',
        color: THEME.green,
      };
    }

    return {
      icon: '',
      title: 'Bolão indisponível',
      description: 'Não foi possível verificar o período de palpites.',
      color: THEME.muted,
    };
  }

  const status = getStatus();

  const homeName = match?.homeTeam ?? 'Mandante';
  const awayName = match?.awayTeam ?? 'Visitante';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >

      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerTexts}>
            <Text style={styles.eyebrow}>CLIMA DE JOGO</Text>
            <Text style={styles.pageTitle}>Bolão da Nação</Text>
          </View>

        </View>

        <Text style={styles.pageSubtitle}>
          Acerte o placar. Mostre que entende de futebol.
        </Text>
      </View>

      <View style={styles.matchCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionEyebrow}>
            PRÓXIMO CONFRONTO
          </Text>

          {match?.league && (
            <View style={styles.leagueBadge}>
              <Text style={styles.leagueText} numberOfLines={1}>
                {match.league}
              </Text>
            </View>
          )}
        </View>

        {loadingMatch ? (
          <View style={styles.loadingArea}>
            <ActivityIndicator size="large" color={THEME.red} />
            <Text style={styles.loadingText}>
              Buscando partida...
            </Text>
          </View>
        ) : (
          <>

            <View style={styles.teamsRow}>
              <View style={styles.teamColumn}>
                <View style={styles.badgeContainer}>
                  {match?.homeBadge ? (
                    <Image
                      source={{ uri: match.homeBadge }}
                      style={styles.teamBadge}
                      resizeMode="contain"
                    />
                  ) : (
                    <Text style={styles.badgePlaceholder}>—</Text>
                  )}
                </View>

                <Text
                  style={styles.teamName}
                  numberOfLines={2}
                >
                  {homeName}
                </Text>
              </View>

              <View style={styles.vsColumn}>
                <Text style={styles.vsText}>VS</Text>

                {kickoffAt && (
                  <>
                    <Text style={styles.matchDate}>
                      {formatMatchDate(kickoffAt)}
                    </Text>
                    <Text style={styles.matchTime}>
                      {formatMatchTime(kickoffAt)}
                    </Text>
                  </>
                )}
              </View>

              <View style={styles.teamColumn}>
                <View style={styles.badgeContainer}>
                  {match?.awayBadge ? (
                    <Image
                      source={{ uri: match.awayBadge }}
                      style={styles.teamBadge}
                      resizeMode="contain"
                    />
                  ) : (
                    <Text style={styles.badgePlaceholder}>—</Text>
                  )}
                </View>

                <Text
                  style={styles.teamName}
                  numberOfLines={2}
                >
                  {awayName}
                </Text>
              </View>
            </View>

            {match?.stadium && (
              <View style={styles.stadiumRow}>

                <Text style={styles.stadiumText}>
                  {match.stadium}
                </Text>
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.predictionHeader}>
              <Text style={styles.predictionTitle}>
                Qual será o placar?
              </Text>

              <Text style={styles.predictionSubtitle}>
                Escolha quantos gols cada time vai marcar.
              </Text>
            </View>

            <View style={styles.scoreRow}>

              <View style={styles.scoreColumn}>
                <View style={styles.scoreBox}>
                  <Text style={styles.scoreNumber}>
                    {homeScore}
                  </Text>
                </View>

                <View style={styles.scoreButtons}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Diminuir gols do mandante"
                    onPress={() => changeScore('home', -1)}
                    disabled={scoreDisabled || homeScore === 0}
                    style={[
                      styles.scoreButton,
                      (scoreDisabled || homeScore === 0) &&
                        styles.disabledScoreButton,
                    ]}
                  >
                    <Text style={styles.scoreButtonText}>−</Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Aumentar gols do mandante"
                    onPress={() => changeScore('home', 1)}
                    disabled={scoreDisabled || homeScore === 20}
                    style={[
                      styles.scoreButton,
                      (scoreDisabled || homeScore === 20) &&
                        styles.disabledScoreButton,
                    ]}
                  >
                    <Text style={styles.scoreButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>

              <Text style={styles.scoreSeparator}>:</Text>

              <View style={styles.scoreColumn}>
                <View style={styles.scoreBox}>
                  <Text style={styles.scoreNumber}>
                    {awayScore}
                  </Text>
                </View>

                <View style={styles.scoreButtons}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Diminuir gols do visitante"
                    onPress={() => changeScore('away', -1)}
                    disabled={scoreDisabled || awayScore === 0}
                    style={[
                      styles.scoreButton,
                      (scoreDisabled || awayScore === 0) &&
                        styles.disabledScoreButton,
                    ]}
                  >
                    <Text style={styles.scoreButtonText}>−</Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Aumentar gols do visitante"
                    onPress={() => changeScore('away', 1)}
                    disabled={scoreDisabled || awayScore === 20}
                    style={[
                      styles.scoreButton,
                      (scoreDisabled || awayScore === 20) &&
                        styles.disabledScoreButton,
                    ]}
                  >
                    <Text style={styles.scoreButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>
            </View>

            {hasPrediction && (
              <View style={styles.savedNotice}>
                <Text style={styles.savedNoticeText}>
                  Palpite registrado para esta partida.
                </Text>
              </View>
            )}
          </>
        )}
      </View>

      <View style={styles.inlineStatus}>
        <Text style={[styles.inlineStatusTitle, { color: status.color }]}>{status.title}</Text>
        <Text style={styles.inlineStatusText}>{status.description}</Text>
      </View>

      {checkingLastResult && (
        <View style={styles.inlineStatus}>
          <Text style={styles.inlineStatusText}>Conferindo seu último palpite...</Text>
        </View>
      )}

      {myResult !== null && displayPrediction && displayResult && (
        <View style={styles.resultCard}>
          <Text style={styles.resultEyebrow}>
            {Test
              ? 'RESULTADO DO BOLÃO · SIMULAÇÃO'
              : 'RESULTADO DO SEU ÚLTIMO PALPITE'}
          </Text>

          <Text style={styles.resultIcon}>
            {resultMessage[myResult].icon}
          </Text>

          <Text
            style={[
              styles.resultTitle,
              { color: resultMessage[myResult].color },
            ]}
          >
            {resultMessage[myResult].title}
          </Text>

          <Text style={styles.resultDescription}>
            {resultMessage[myResult].description}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.predictionSubtitle}>
            {Test
              ? 'Resultado da partida (simulado)'
              : 'Placar final informado pela TheSportsDB'}
          </Text>

          <Text style={styles.predictionTitle}>
            {Test ? match?.homeTeam : lastAssessment?.match.homeTeam}
            {' '}{displayResult.homeScore} × {displayResult.awayScore}{' '}
            {Test ? match?.awayTeam : lastAssessment?.match.awayTeam}
          </Text>

          <Text style={styles.predictionSubtitle}>
            Seu palpite salvo
          </Text>

          <Text style={styles.predictionTitle}>
            {displayPrediction.homeScore} × {displayPrediction.awayScore}
          </Text>
        </View>
      )}

      <Pressable
        accessibilityRole="button"
        onPress={handleSavePrediction}
        disabled={scoreDisabled}
        style={({ pressed }) => [
          styles.saveButton,
          scoreDisabled && styles.disabledSaveButton,
          pressed && !scoreDisabled && styles.pressedSaveButton,
        ]}
      >
        {saving ? (
          <ActivityIndicator color={THEME.white} />
        ) : (
          <Text style={styles.saveButtonText}>
            {hasPrediction
              ? '✓ Atualizar meu palpite'
              : '✓ Salvar meu palpite'}
          </Text>
        )}
      </Pressable>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Os palpites só podem ser enviados ou alterados
          durante o período permitido.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  resultCard: {
    backgroundColor: '#241C20',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#493137',
    padding: 22,
    gap: 15,
    alignItems: 'center',
  },
  resultEyebrow: {
    color: '#B5B5BD',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
    textAlign: 'center',
  },
  resultIcon: {
    fontSize: 42,
    textAlign: 'center',
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  resultDescription: {
    color: '#CBC3C5',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  inlineStatus: { gap: 5, paddingHorizontal: 2, paddingTop: 2 },
  inlineStatusTitle: { color: Colors.text, fontSize: 13, fontWeight: '700' },
  inlineStatusText: { color: Colors.textSecondary, fontSize: 12, lineHeight: 18 },
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 44,
    gap: 20,
  },

  header: {
    gap: 10,
  },

  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerTexts: {
    flex: 1,
  },

  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    color: THEME.red,
    marginBottom: 8,
  },

  pageTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: THEME.white,
    letterSpacing: -0.7,
  },

  pageSubtitle: {
    fontSize: 14,
    color: THEME.muted,
    lineHeight: 21,
  },

  trophyCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#2C1B20',
    borderWidth: 1,
    borderColor: '#533037',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },

  trophyIcon: {
    fontSize: 25,
  },

  statusCard: {
    backgroundColor: '#241C20',
    borderColor: '#493137',
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },

  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  statusIcon: {
    fontSize: 18,
  },

  statusTitle: {
    fontSize: 15,
    fontWeight: '700',
    flexShrink: 1,
  },

  statusDescription: {
    color: '#CBC3C5',
    fontSize: 13,
    lineHeight: 20,
  },

  matchCard: {
    backgroundColor: THEME.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 18,
    gap: 20,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  sectionEyebrow: {
    color: THEME.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },

  leagueBadge: {
    backgroundColor: THEME.cardSecondary,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    maxWidth: '56%',
  },

  leagueText: {
    color: THEME.muted,
    fontSize: 10,
    fontWeight: '700',
  },

  loadingArea: {
    paddingVertical: 65,
    alignItems: 'center',
    gap: 14,
  },

  loadingText: {
    fontSize: 13,
    color: THEME.muted,
  },

  teamsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },

  teamColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 12,
  },

  badgeContainer: {
    width: 80,
    height: 80,
    backgroundColor: THEME.cardSecondary,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
  },

  teamBadge: {
    width: 59,
    height: 59,
  },

  badgePlaceholder: {
    fontSize: 34,
  },

  teamName: {
    color: THEME.white,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 17,
    minHeight: 34,
  },

  vsColumn: {
    minWidth: 64,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 13,
    gap: 5,
  },

  vsText: {
    fontSize: 22,
    fontWeight: '900',
    color: THEME.white,
  },

  matchDate: {
    color: THEME.muted,
    fontSize: 11,
    textAlign: 'center',
    textTransform: 'uppercase',
  },

  matchTime: {
    color: THEME.muted,
    fontSize: 16,
    fontWeight: '800',
  },

  stadiumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },

  stadiumIcon: {
    fontSize: 13,
  },

  stadiumText: {
    color: THEME.muted,
    fontSize: 12,
    textAlign: 'center',
    flexShrink: 1,
  },

  divider: {
    height: 1,
    backgroundColor: THEME.border,
  },

  predictionHeader: {
    alignItems: 'center',
    gap: 6,
  },

  predictionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.white,
    textAlign: 'center',
  },

  predictionSubtitle: {
    fontSize: 12,
    color: THEME.muted,
    textAlign: 'center',
    lineHeight: 18,
  },

  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 15,
  },

  scoreColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 13,
  },

  scoreBox: {
    backgroundColor: THEME.background,
    width: '100%',
    maxWidth: 120,
    height: 95,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    justifyContent: 'center',
    alignItems: 'center',
  },

  scoreNumber: {
    color: THEME.white,
    fontSize: 51,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },

  scoreSeparator: {
    color: '#676A75',
    fontSize: 39,
    fontWeight: '300',
    marginBottom: 50,
  },

  scoreButtons: {
    flexDirection: 'row',
    gap: 12,
  },

  scoreButton: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: THEME.cardSecondary,
    borderWidth: 1,
    borderColor: '#43444D',
    justifyContent: 'center',
    alignItems: 'center',
  },

  scoreButtonText: {
    color: THEME.white,
    fontSize: 27,
    fontWeight: '500',
    lineHeight: 32,
  },

  disabledScoreButton: {
    opacity: 0.3,
  },

  savedNotice: {
    backgroundColor: THEME.cardSecondary,
    borderRadius: 10,
    padding: 12,
  },

  savedNoticeText: {
    color: THEME.muted,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },

  saveButton: {
    backgroundColor: THEME.red,
    minHeight: 57,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },

  disabledSaveButton: {
    backgroundColor: THEME.cardSecondary,
    opacity: 0.8,
  },

  pressedSaveButton: {
    backgroundColor: THEME.redDark,
  },

  saveButtonText: {
    color: THEME.white,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  footer: {
    alignItems: 'center',
    paddingHorizontal: 12,
  },

  footerText: {
    color: '#858690',
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
  },
});
