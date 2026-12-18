import { router } from 'expo-router';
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
import { registerUser } from '../services/authService';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

    async function handleRegister() {
        
        if (loading) return;

        if (!email.trim() || !password || !confirmPassword) {
            Alert.alert('Atenção', 'Preencha todos os campos.');
            return;
        }

       if (password.length < 6) {
            Alert.alert('Atenção', 'A senha precisa ter pelo menos 6 caracteres.');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Atenção', 'As senhas não coincidem.');
            return;
        }

        setLoading(true);

        try {
            await registerUser(email.trim(), password);
        } catch (error) {
            console.error('Erro no cadastro:', error);

            Alert.alert(
                'Erro no cadastro',
                'Não foi possível criar sua conta. Verifique os dados.'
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
            <Text style={styles.appTitle}>FAÇA PARTE DA NAÇÃO</Text>
            <Text style={styles.subtitle}>Crie sua conta no Clima de Jogo</Text>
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
              
        <TextInput
            placeholder="Confirme sua senha"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            style={styles.input}
            placeholderTextColor={Colors.textSecondary}
        />

        <Pressable
            style={[
                styles.registerButton,
                loading && { opacity: 0.6 },
            ]}
            onPress={handleRegister}
            disabled={loading}
        >
            <Text style={styles.registerButtonText}>
                {loading ? 'Criando conta...' : 'Criar minha conta'}
            </Text>
        </Pressable>
        <Pressable onPress={() => router.replace('/login')}>
            <Text style={styles.loginLink}>
                Já tem uma conta? Entrar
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

  registerButton: {
    backgroundColor: Colors.primary,
    padding: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },

  registerButtonText: {
    color: Colors.text,
    fontSize: FontSize.md,
    fontWeight: 'bold',
  },

  loginLink: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    textAlign: 'center',
    marginTop: Spacing.md,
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
});