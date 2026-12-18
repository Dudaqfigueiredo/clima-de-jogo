import { useEffect, useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { Colors, FontSize, Radius, Spacing } from '../constants/theme';

import { DiffGameTime } from '@/utils/countdown';

type CountDownProps = {
  gameTime: string;
};

export default function CountDown({ gameTime }: CountDownProps) {

    const [time, setTime] = useState(() =>
    DiffGameTime(gameTime)
    );

    useEffect(() => {
    setTime(DiffGameTime(gameTime));

    const interval = setInterval(() => {
        setTime(DiffGameTime(gameTime));
    }, 1_000);

    return () => clearInterval(interval);
    }, [gameTime]);


  return (
    <View style={styles.countdownCard}>
        <Text style={styles.title}>Contagem regressiva</Text>
        <View style={styles.timeContainer}>
            <View style={styles.timeBox}>
                <Text style={styles.timeValue}>
                    {String(time.days).padStart(2, '0')}
                </Text>
                <Text style={styles.subtitle}>Dias</Text>
            </View>
            <View style={styles.timeBox}>
                <Text style={styles.timeValue}>
                    {String(time.hours).padStart(2, '0')}
                </Text>
                <Text style={styles.subtitle}>Horas</Text>
            </View>
            <View style={styles.timeBox}>
                <Text style={styles.timeValue}>
                    {String(time.minutes).padStart(2, '0')}
                </Text>
                <Text style={styles.subtitle}>Minutos</Text>
            </View>
        </View>

        
    </View>
  );
}

const styles = StyleSheet.create({
    countdownCard: {
        backgroundColor: Colors.surface,
        padding: Spacing.md,
        borderRadius: Radius.lg,
        marginTop: Spacing.md,
        gap: Spacing.md,
    },
    timeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: Spacing.sm,
    },
    timeBox: {
        flex: 1,
        backgroundColor: Colors.background,
        padding: Spacing.md,
        borderRadius: Radius.md,
        alignItems: 'center',
        gap: Spacing.xs,
    },
    title: {
        fontSize: FontSize.md,
        fontWeight: 'bold',
        color: Colors.text,
    },
    timeValue: {
        fontSize: FontSize.xl,
        fontWeight: 'bold',
        color: Colors.text,
    },
    subtitle: {
        fontSize: FontSize.xs,
        color: Colors.textSecondary,
        textAlign: 'center',
    },
    finalText: {
        fontSize: FontSize.xs,
        color: Colors.textSecondary,
        textAlign: 'center',
    },
});

