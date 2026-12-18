import {
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Colors, FontSize, Radius, Spacing } from '../constants/theme';

import type { MatchData } from '../services/footballService';

export default function MatchCard({ match }: { match: MatchData }) {

  const matchDate = new Date(match.date + 'Z');

  const matchTime = matchDate.toLocaleTimeString('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
  });

  const formattedDate = matchDate.toLocaleDateString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const gameDay = matchDate.toLocaleDateString('en-CA', {
    timeZone: 'America/Sao_Paulo',
  });

  const today = new Date().toLocaleDateString('en-CA', {
    timeZone: 'America/Sao_Paulo',
  });

  const isGameToday = gameDay === today;

  return (
    <View style={styles.matchCard}>
        <Text style={styles.titleContainer}>
          {isGameToday
              ? 'HOJE É DIA DE MENGÃO!'
              : 'PRÓXIMO JOGO DO MENGÃO!'}
        </Text>
        <View style={styles.dateContainer}>
          <Text style={styles.matchDate}>
              {formattedDate}
          </Text>
        </View>
        <View style={styles.teamsContainer}>
            <View style={styles.teamColumn}>
                <Image
                    source={
                        match.homeBadge
                            ? { uri: match.homeBadge }
                            : require('../../assets/teams/generic.png')
                    }
                    style={styles.teamLogo}
                />
                <Text style={styles.teamName}>{match.homeTeam}</Text>
            </View>
            <View style={styles.teamColumn}>
                <Text style={styles.versus}>VS</Text>
                <Text style={styles.matchTime}>{matchTime}</Text>
            </View>
            <View style={styles.teamColumn}>
                <Image
                    source={
                        match.awayBadge
                            ? { uri: match.awayBadge }
                            : require('../../assets/teams/generic.png')
                    }
                    style={styles.teamLogo}
                />
                <Text style={styles.teamName}>{match.awayTeam}</Text>
            </View>
        </View>
        <Text style={styles.matchLocation}>
          {match.stadium ?? 'Estádio não informado'}
        </Text>
    </View>
  );
}



const styles = StyleSheet.create({
  titleContainer: {
    fontSize: FontSize.md,
    fontWeight: 'bold',
    color: Colors.text,
  },
  matchCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginTop: 20,
    gap: 16,
  },
  teamsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  teamColumn: {
      flex: 1,
      minWidth: 0,
      alignItems: 'center',
      gap: Spacing.sm,
  },
  teamName: {
      fontSize: FontSize.md,
      fontWeight: 'bold',
      color: Colors.text,
      textAlign: 'center',
  },
  versus: {
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
  },
  teamLogo: {
    width: 70,
    height: 70,
    resizeMode: 'contain',
  },
  matchTime: {
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  matchLocation: {
    fontSize: FontSize.sm,
    color: Colors.text,
    textAlign: 'center',
    alignSelf: 'center',
  },
  dateContainer: {
    backgroundColor: Colors.surfaceRaised,
    padding: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  matchDate: {
      fontSize: FontSize.md,
      fontWeight: 'bold',
      color: Colors.text,
      textAlign: 'center',
      textTransform: 'capitalize',
  },
});
