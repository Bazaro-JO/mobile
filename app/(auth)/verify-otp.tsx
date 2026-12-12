import { MarketText as Text } from '../../src/components/MarketText';
import { useCopy } from '../../src/i18n/useCopy';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authApi } from '../../src/api/endpoints';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useTheme } from '../../src/theme/useTheme';

export default function VerifyOtpScreen() {
  const theme = useTheme();
  const t = useCopy();
  const { email } = useLocalSearchParams<{ email?: string }>();
  const userEmail = email || useAuthStore.getState().user?.email || '';
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (otp.trim().length < 4) {
      Alert.alert(t("Invalid Code"), t("Enter the 6-digit OTP sent to your email."));
      return;
    }
    setLoading(true);
    try {
      await authApi.verifyOtp({ email: userEmail, otp: otp.trim() });
      Alert.alert(t("Verified!"), t("Your email has been verified."), [
        { text: t("Continue"), onPress: () => router.replace('/(tabs)') },
      ]);
    } catch (err: any) {
      Alert.alert(t("Verification Failed"), err?.message || t("Invalid OTP code."));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await authApi.resendOtp({ email: userEmail });
      Alert.alert(t("OTP Sent"), t("A new verification code was sent to your email."));
    } catch (err: any) {
      Alert.alert(t("Error"), err?.message || t("Could not resend OTP."));
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.container}>
        <Text style={[styles.title, { color: theme.text }]}>{t("Verify Email")}</Text>
        <Text style={[styles.sub, { color: theme.textMuted }]}>
          {t("Enter the 6-digit verification code sent to")} {userEmail}
        </Text>

        <TextInput
          value={otp}
          onChangeText={setOtp}
          placeholder={t("6-digit OTP")}
          keyboardType="number-pad"
          maxLength={6}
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
          onPress={handleVerify}
          disabled={loading}
          style={[
            styles.btn,
            { backgroundColor: loading ? theme.textMuted : theme.primary },
          ]}
        >
          <Text style={styles.btnText}>
            {loading ? t("Verifying...") : t("Verify Account")}
          </Text>
        </Pressable>

        <Pressable onPress={handleResend} style={styles.resendBtn}>
          <Text style={{ color: theme.primary, fontSize: 13, fontWeight: '700' }}>{t("Resend Code")}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 24, justifyContent: 'center', gap: 14 },
  title: { fontSize: 26, fontWeight: '800' },
  sub: { fontSize: 14, lineHeight: 20 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 6,
    textAlign: 'center',
    marginTop: 8,
  },
  btn: { paddingVertical: 15, borderRadius: 14, alignItems: 'center' },
  btnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  resendBtn: { alignItems: 'center', marginTop: 8 },
});
