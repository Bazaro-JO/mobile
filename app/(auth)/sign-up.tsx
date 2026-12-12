import { MarketText as Text } from '../../src/components/MarketText';
import { useCopy } from '../../src/i18n/useCopy';
import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authApi } from '../../src/api/endpoints';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useTheme } from '../../src/theme/useTheme';

export default function SignUpScreen() {
  const theme = useTheme();
  const t = useCopy();
  const setSession = useAuthStore((s) => s.setSession);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim() || !password) {
      Alert.alert(t("Missing Fields"), t("Please complete all required fields."));
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.signUp({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        gender,
      });
      await setSession(res.token, res.user);
      router.replace({
        pathname: '/(auth)/verify-otp',
        params: { email: email.trim() },
      });
    } catch (err: any) {
      Alert.alert(t("Sign Up Failed"), err?.message || t("Unable to create account."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.container}>
          <Pressable onPress={() => router.back()} style={styles.closeBtn} hitSlop={8}>
            <X size={24} color={theme.text} />
          </Pressable>

          <Text style={[styles.title, { color: theme.text }]}>{t("Create Account")}</Text>
          <Text style={[styles.sub, { color: theme.textMuted }]}>{t("Join Bazaro-JO for fast delivery across Jordan.")}</Text>

          <View style={styles.form}>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput
                value={firstName}
                onChangeText={setFirstName}
                placeholder={t("First Name")}
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { flex: 1, backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
              />
              <TextInput
                value={lastName}
                onChangeText={setLastName}
                placeholder={t("Last Name")}
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { flex: 1, backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
              />
            </View>

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder={t("Email address")}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
            />

            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder={t("Phone (+96279...)")}
              keyboardType="phone-pad"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
            />

            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder={t("Password (min 8 chars)")}
              secureTextEntry
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              {(['male', 'female'] as const).map((g) => {
                const active = gender === g;
                return (
                  <Pressable
                    key={g}
                    onPress={() => setGender(g)}
                    style={[
                      styles.genderBtn,
                      {
                        backgroundColor: active ? `${theme.primary}18` : theme.surface,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? theme.primary : theme.text,
                        fontWeight: active ? '700' : '500',
                        textTransform: 'capitalize',
                      }}
                    >
                      {g}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={handleSignUp}
              disabled={loading}
              style={[
                styles.submitBtn,
                { backgroundColor: loading ? theme.textMuted : theme.primary },
              ]}
            >
              <Text style={styles.submitText}>
                {loading ? t("Creating account...") : t("Create Account")}
              </Text>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <Text style={{ color: theme.textMuted, fontSize: 13 }}>
              {t("Already have an account?")}{' '}
            </Text>
            <Pressable onPress={() => router.replace('/(auth)/sign-in')}>
              <Text style={{ color: theme.primary, fontSize: 13, fontWeight: '700' }}>{t("Sign In")}</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  closeBtn: { position: 'absolute', top: 18, right: 20 },
  title: { fontSize: 26, fontWeight: '800' },
  sub: { fontSize: 14, marginTop: 6 },
  form: { marginTop: 22, gap: 12 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
  },
  genderBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  submitBtn: {
    marginTop: 8,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  submitText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 22 },
});
