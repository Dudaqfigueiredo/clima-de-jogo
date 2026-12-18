import Ionicons from '@expo/vector-icons/Ionicons';
import {
    Alert,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { useCallback, useEffect, useRef, useState, type ComponentProps } from 'react';
import { Colors, FontSize, Radius, Spacing } from '../constants/theme';
import type { MatchData } from '../services/footballService';
import { getStadiumLocation } from '../services/locationService';
import { getWeather, type HourlyWeather } from '../services/weatherService';

function getWeatherIcon(code: number, isDay: boolean): ComponentProps<typeof Ionicons>['name'] {
    if (code === 0) return isDay ? 'sunny-outline' : 'moon-outline';
    if (code === 1 || code === 2) return isDay ? 'partly-sunny-outline' : 'cloudy-night-outline';
    if (code === 3 || code === 45 || code === 48) return 'cloud-outline';
    if ([51, 53, 55, 56, 57].includes(code)) return 'rainy-outline';
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'rainy-outline';
    if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow-outline';
    if ([95, 96, 99].includes(code)) return 'thunderstorm-outline';
    return 'cloud-outline';
}

function getWeatherDescription(code: number): string {
    if (code === 0) return 'Céu limpo';
    if (code <= 2) return 'Parcialmente nublado';
    if (code === 3) return 'Nublado';
    if ([45, 48].includes(code)) return 'Neblina';
    if ([95, 96, 99].includes(code)) return 'Trovoadas';
    if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Neve';
    return 'Possibilidade de chuva';
}

interface WeatherData {
    temperature: number;
    humidity: number;
    apparent: number;
    wind: number;
    precipitation: number;
    hours: HourlyWeather[];
}

interface WeatherCardProps {
    match: MatchData;
    onWeatherChange: (weather: HourlyWeather | null) => void;
}

export default function WeatherCard({
    match,
    onWeatherChange,
}: WeatherCardProps) {

    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [loading, setLoading] = useState(false);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const [selectedHour, setSelectedHour] = useState(2);

    const requestId = useRef(0);

    const matchDate = new Date(`${match.date}Z`);

    const gameTime = new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'America/Sao_Paulo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        hourCycle: 'h23',
    }).format(matchDate).replace(' ', 'T') + ':00';

    const handleUpdateWeather = useCallback(async () => {
        const currentRequest = ++requestId.current;

        setLoading(true);

        try {
            if (!match.venueId) {
                throw new Error('Estádio não identificado.');
            }

            const location = await getStadiumLocation(
                match.venueId,
                match.stadium
            );

            const data = await getWeather(
                location.latitude,
                location.longitude,
                gameTime
            );

            if (currentRequest !== requestId.current) {
                return;
            }

            const initialIndex = Math.min(2, data.hours.length - 1);

            setSelectedHour(initialIndex);
            setWeather(data);
            onWeatherChange(data.hours[initialIndex] ?? null);
            setLastUpdated(new Date());

        } catch (error) {
            if (currentRequest !== requestId.current) {
                return;
            }

            console.error('Erro ao consultar previsão:', error);
            Alert.alert('Erro', 'Não foi possível consultar a previsão.');
        } finally {
            if (currentRequest === requestId.current) {
                setLoading(false);
            }
        }
    }, [match.venueId, gameTime, onWeatherChange]);

    useEffect(() => {
        onWeatherChange(null);
        handleUpdateWeather();

        return () => {
            requestId.current++;
        };
    }, [handleUpdateWeather]);

    const selectedWeather = weather?.hours[selectedHour];

  return (
    <View style={styles.weatherCard}>
        <Text style={styles.weatherTitle}>Clima na hora do jogo</Text>
        <View style={styles.hoursContainer}>
            {weather?.hours.map((hour, index) => (
                <Pressable
                    key={hour.time}
                    disabled={loading}
                    onPress={() => {
                        setSelectedHour(index);
                        onWeatherChange(hour);
                    }}
                    style={[
                        styles.hourButton,
                        selectedHour === index && styles.selectedHourButton,
                    ]}
                >
                    <Text
                        style={[
                            styles.hourText,
                            selectedHour === index && styles.selectedHourText,
                        ]}
                    >
                        {hour.time.slice(11, 16)}
                    </Text>
                    <Ionicons
                        name={getWeatherIcon(hour.weatherCode, hour.isDay)}
                        size={20}
                        color={selectedHour === index ? '#FFFFFF' : Colors.textSecondary}
                        accessibilityLabel={getWeatherDescription(hour.weatherCode)}
                    />
                    <Text style={[styles.hourTemperature, selectedHour === index && styles.selectedHourText]}>
                        {Math.round(hour.temperature)}°
                    </Text>
                    {hour.time === gameTime && (
                        <Text style={styles.gameHourLabel}>Jogo</Text>
                    )}
                </Pressable>
            ))}
        </View>
        <View style={styles.weatherMain}>
            <View style={styles.temperatureColumn}>
                <Text style={styles.temperatureValue}>
                    {loading && !weather
                        ? 'Carregando'
                        : selectedWeather
                            ? `${selectedWeather.temperature}°C`
                            : '--°C'}
                </Text>
                <Text style={styles.weatherLabel}>Temperatura Prevista</Text>
                <Text style={styles.feelsLike}>
                    Sensação térmica:{' '}
                    {loading && !weather
                        ? 'Carregando'
                        : selectedWeather
                            ? `${selectedWeather.apparent}°C`
                            : '--°C'}
                </Text>
            </View>
            <View style={styles.rainColumn}>
                <Text style={styles.rainValue}>
                    {selectedWeather ? `${selectedWeather.precipitation}%` : '--%'}
                </Text>
                <Text style={styles.weatherLabel}>Chance de chuva</Text>
            </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.weatherDetails}>
            <Text style={styles.weatherDetail}>
                {loading && !weather
                        ? 'Carregando'
                        : selectedWeather
                            ? `${selectedWeather.humidity}%`
                            : '--%'} umidade
            </Text>
            <Text style={styles.weatherDetail}>
                {loading && !weather
                        ? 'Carregando'
                        : selectedWeather
                            ? `${selectedWeather.wind} km/h`
                            : '-- km/h'} vento
            </Text>
        </View>
        {lastUpdated && (
            <Text style={styles.lastUpdatedText}>
                Consulta realizada às{' '}
                {lastUpdated.toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                })}
                {' '}• Fonte: Open-Meteo
            </Text>
        )}
        <Pressable
            onPress={handleUpdateWeather}
            disabled={loading}
            style={styles.updateButton}
            >
            <Text style={styles.updateButtonText}>
                {loading ? 'Atualizando' : 'Atualizar previsão'}
            </Text>
        </Pressable>

    </View>
  );
}



const styles = StyleSheet.create({
    weatherTitle: {
        fontSize: FontSize.md,
        fontWeight: 'bold',
        color: Colors.text,
    },
    weatherCard: {
        backgroundColor: Colors.surface,
        padding: Spacing.md,
        borderRadius: Radius.lg,
        marginTop: Spacing.md,
        gap: Spacing.md,
    },
    weatherMain: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    weatherDetails: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    temperatureValue: {
        fontSize: FontSize.xxl,
        fontWeight: 'bold',
        color: Colors.text,
    },

    weatherLabel: {
        fontSize: FontSize.xs,
        color: Colors.textSecondary,
    },

    feelsLike: {
        fontSize: FontSize.sm,
        color: Colors.text,
    },
    rainValue: {
        fontSize: FontSize.xl,
        fontWeight: 'bold',
        color: Colors.text,
    },
    temperatureColumn: {
        flex: 1,
        alignItems: 'flex-start',
        gap: Spacing.sm,
    },

    rainColumn: {
        alignItems: 'flex-end',
        gap: Spacing.sm,
    },
    weatherDetail: {
        fontSize: FontSize.sm,
        color: Colors.text,
        textAlign: 'center',
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border,
    },
    updateButton: {
        backgroundColor: Colors.primary,
        padding: Spacing.md,
        borderRadius: Radius.md,
        alignItems: 'center',
        marginTop: Spacing.sm,
    },
    updateButtonText: {
        color: Colors.text,
        fontSize: FontSize.sm,
        fontWeight: 'bold',
    },
    hoursContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: Spacing.xs,
    },

    hourButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: Radius.md,
        backgroundColor: Colors.background,
        alignItems: 'center',
        gap: 6,
        minWidth: 0,
    },
    hourTemperature: {
        fontSize: FontSize.sm,
        color: Colors.text,
        fontWeight: '700',
    },

    selectedHourButton: {
        backgroundColor: Colors.primary,
    },

    hourText: {
        fontSize: FontSize.xs,
        fontWeight: 'bold',
        color: Colors.text,
    },
    selectedHourText: {
        color: '#FFFFFF',
    },
    gameHourLabel: {
        fontSize: 9,
        color: '#FFFFFF',
        marginTop: 3,
    },
    lastUpdatedText: {
        color: Colors.textSecondary,
        fontSize: FontSize.xs,
        textAlign: 'center',
    },
});
