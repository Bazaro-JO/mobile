import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authApi } from '../../src/api/endpoints';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useTheme } from '../../src/theme/useTheme';

export default function SignInScreen() {
  const theme = useTheme();
  const setSession = useAuthStore((s) => s.setSession);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing Credentials', 'Enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.signIn({
        email: email.trim(),
        password,
        remember: true,
      });
      await setSession(res.token, res.user);
      router.back();
    } catch (err: any) {
      Alert.alert('Sign In Failed', err?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <Pressable onPress={() => router.back()} style={styles.closeBtn} hitSlop={8}>
          <X size={24} color={theme.text} />
        </Pressable>

        <View style={styles.brandRow}>
          <View style={[styles.logoPill, { backgroundColor: theme.primary }]}>
            <Text style={styles.logoText}>BAZARO</Text>
          </View>
          <Text style={[styles.countryTag, { color: theme.secondary }]}>JO</Text>
        </View>

        <Text style={[styles.title, { color: theme.text }]}>Welcome back</Text>
        <Text style={[styles.sub, { color: theme.textMuted }]}>
          Sign in to track orders, sync your wishlist, and checkout faster.
        </Text>

        <View style={styles.form}>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email address"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            secureTextEntry
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
          />

          <Pressable
            onPress={() => router.push('/(auth)/forgot-password')}
            style={{ alignSelf: 'flex-end' }}
          >
            <Text style={{ color: theme.primary, fontSize: 13, fontWeight: '600' }}>
              Forgot password?
            </Text>
          </Pressable>

          <Pressable
            onPress={handleSignIn}
            disabled={loading}
            style={[
              styles.submitBtn,
              { backgroundColor: loading ? theme.textMuted : theme.primary },
            ]}
          >
            <Text style={styles.submitText}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={{ color: theme.textMuted, fontSize: 13 }}>
            New to Bazaro-JO?{' '}
          </Text>
          <Pressable onPress={() => router.replace('/(auth)/sign-up')}>
            <Text style={{ color: theme.primary, fontSize: 13, fontWeight: '700' }}>
              Create Account
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  closeBtn: { position: 'absolute', top: 18, right: 20 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 18 },
  logoPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  logoText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  countryTag: { fontSize: 14, fontWeight: '800' },
  title: { fontSize: 26, fontWeight: '800' },
  sub: { fontSize: 14, marginTop: 6, lineHeight: 20 },
  form: { marginTop: 24, gap: 12 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
  },
  submitBtn: {
    marginTop: 6,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  submitText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
});
