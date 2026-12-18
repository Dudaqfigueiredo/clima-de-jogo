import { useState } from 'react';
import {
    Alert,
    Image,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { Colors, FontSize, Radius, Spacing } from '../constants/theme';
import { googleLogin, loginUser } from '../services/authService';

import { router } from 'expo-router';


export default function Login() {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleLogin() {
        if (loading) return;

        if (!email.trim() || !password) {
            Alert.alert('Atenção', 'Preencha o e-mail e a senha.');
            return;
        }

        setLoading(true);

        try {
            await loginUser(email.trim(), password);
        } catch (error) {
            Alert.alert(
                'Erro no login',
                'Não foi possível entrar. Verifique seus dados.'
            );
        } finally {
            setLoading(false);
        }
    }


    async function handleGoogleLogin() {
        if (loading) return;

        setLoading(true);

        try {
            const user = await googleLogin();

            if (user === null) {
                return;
            }

        } catch (error) {
            console.error('Erro Google Sign-In:', error);
            Alert.alert(
                'Erro no login',
                'Não foi possível entrar com Google.'
            );
        } finally {
            setLoading(false);
        }
    }


  return (
    <View style={styles.container}>
        <View style={styles.header}>
            <Image
                    source={require('../../assets/teams/flamengo.png')}
                    style={styles.teamLogo}
            />
            <Text style={styles.appTitle}>CLIMA DE JOGO</Text>
            <Text style={styles.subtitle}>A previsão da Nação Rubro-Negra</Text>
        </View>
        <TextInput
            placeholder="Seu e-mail"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
            placeholderTextColor={Colors.textSecondary}
        />

        <TextInput
            placeholder="Sua senha"
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
            secureTextEntry
            style={styles.input}
            placeholderTextColor={Colors.textSecondary}
        />

        <Pressable
            style={[
                styles.loginButton,
                loading && { opacity: 0.6 },
            ]}
            onPress={handleLogin}
            disabled={loading}
        >
            <Text style={styles.loginButtonText}>
                {loading ? 'Entrando...' : 'Entrar'}
            </Text>
        </Pressable>

        <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OU</Text>
            <View style={styles.dividerLine} />
        </View>

        <Pressable
            style={[
                styles.googleButton,
                loading && { opacity: 0.6 },
            ]}
            onPress={handleGoogleLogin}
            disabled={loading}
        >
            <Text style={styles.googleButtonText}>
                {loading ? 'Aguarde...' : 'Continuar com Google'}
            </Text>
        </Pressable>

        <Pressable onPress={() => router.push('/register')}>
            <Text style={styles.registerLink}>
                Não tem uma conta? Cadastre-se
            </Text>
        </Pressable>
                
    </View>
  );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        padding: Spacing.lg,
        justifyContent: 'center',
        gap: Spacing.md,
    },
    input: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: Radius.md,
        padding: Spacing.md,
        color: Colors.text,
        fontSize: FontSize.md,
    },
    loginButton: {
        backgroundColor: Colors.primary,
        padding: Spacing.md,
        borderRadius: Radius.md,
        alignItems: 'center',
        marginTop: Spacing.sm,
    },
    loginButtonText: {
        color: Colors.text,
        fontSize: FontSize.md,
        fontWeight: 'bold',
    },
    header: {
        alignItems: 'center',
        marginBottom: Spacing.lg,
        gap: Spacing.sm,
    },
    appTitle: {
        color: Colors.primary,
        fontSize: FontSize.xxl,
        fontWeight: 'bold',
    },
    subtitle: {
        color: Colors.textSecondary,
        fontSize: FontSize.sm,
    },
    teamLogo: {
        width: 70,
        height: 70,
        resizeMode: 'contain',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        marginVertical: Spacing.sm,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.border,
    },
    dividerText: {
        color: Colors.textSecondary,
        fontSize: FontSize.xs,
    },
    googleButton: {
        backgroundColor: '#FFFFFF',
        padding: Spacing.md,
        borderRadius: Radius.md,
        alignItems: 'center',
    },
    googleButtonText: {
        color: '#242424',
        fontSize: FontSize.md,
        fontWeight: 'bold',
    },
    registerLink: {
        color: Colors.textSecondary,
        fontSize: FontSize.sm,
        textAlign: 'center',
        marginTop: Spacing.md,
    },
});