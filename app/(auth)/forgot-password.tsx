import { MarketText as Text } from '../../src/components/MarketText';
import { useCopy } from '../../src/i18n/useCopy';
import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authApi } from '../../src/api/endpoints';
import { useTheme } from '../../src/theme/useTheme';

export default function ForgotPasswordScreen() {
  const theme = useTheme();
  const t = useCopy();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim()) {
      Alert.alert(t("Email Required"), t("Enter your account email address."));
      return;
    }
    setLoading(true);
    try {
      await authApi.forgetPassword({
        email: email.trim(),
        origin: 'https://bazaro.jo',
      });
      Alert.alert(
        t("Reset Link Sent"),
        t("Check your email for password reset instructions."),
        [{ text: t("OK"), onPress: () => router.back() }]
      );
    } catch (err: any) {
      Alert.alert(t("Error"), err?.message || t("Could not send reset email."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.container}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
          <ArrowLeft size={22} color={theme.text} />
        </Pressable>

        <Text style={[styles.title, { color: theme.text }]}>{t("Reset Password")}</Text>
        <Text style={[styles.sub, { color: theme.textMuted }]}>{t("Enter your email and we will send you a password reset link.")}</Text>

        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder={t("Email address")}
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

        <Pressable
          onPress={handleSubmit}
          disabled={loading}
          style={[
            styles.btn,
            { backgroundColor: loading ? theme.textMuted : theme.primary },
          ]}
        >
          <Text style={styles.btnText}>
            {loading ? t("Sending...") : t("Send Reset Link")}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 24, justifyContent: 'center', gap: 14 },
  backBtn: { position: 'absolute', top: 18, left: 20 },
  title: { fontSize: 26, fontWeight: '800' },
  sub: { fontSize: 14, lineHeight: 20 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    marginTop: 8,
  },
  btn: { paddingVertical: 15, borderRadius: 14, alignItems: 'center' },
  btnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
