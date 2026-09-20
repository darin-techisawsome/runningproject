import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { theme } from '@/components/ui/theme';
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase/client';
import { signInWithGoogle } from '@/lib/firebase/googleAuth';
import { useAuthStore } from '@/state/authStore';
import { TextField } from '../components/TextField';
import { GoogleButton } from '../components/GoogleButton';
import { ConfigNotice } from '../components/ConfigNotice';
import type { AuthStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignUp'>;

export function SignUpScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const enterGuestMode = useAuthStore((s) => s.enterGuestMode);

  const handleSignUp = async () => {
    setError(null);
    setInfo(null);
    if (!email || !password) {
      setError('Enter an email and password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(credential.user);
      setInfo('Account created — check your email to confirm before signing in.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Account creation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Google sign-in failed.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>Join the crew</Text>
          <Text style={styles.sub}>Create an account to start battling and stacking loot.</Text>

          {!isFirebaseConfigured && <ConfigNotice />}

          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            placeholder="you@example.com"
          />
          <TextField
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="At least 6 characters"
          />
          <TextField
            label="Confirm password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            placeholder="••••••••"
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}
          {info ? <Text style={styles.info}>{info}</Text> : null}

          <Button
            label={loading ? 'Creating account…' : 'Create account'}
            onPress={handleSignUp}
            loading={loading}
            disabled={!isFirebaseConfigured}
            style={styles.primaryBtn}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <GoogleButton onPress={handleGoogle} loading={googleLoading} disabled={!isFirebaseConfigured} />

          {(!isFirebaseConfigured || __DEV__) && (
            <Button label="Continue as Guest" variant="ghost" onPress={enterGuestMode} style={styles.guestBtn} />
          )}

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Text style={styles.footerLink} onPress={() => navigation.navigate('SignIn')}>
              Sign in
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1, paddingTop: theme.spacing(6), paddingBottom: theme.spacing(8) },
  heading: {
    color: theme.colors.text,
    fontFamily: theme.font.family.display,
    fontSize: theme.font.size.hero,
    letterSpacing: 0.5,
  },
  sub: {
    color: theme.colors.textMuted,
    fontFamily: theme.font.family.body,
    fontSize: theme.font.size.md,
    marginTop: theme.spacing(1),
    marginBottom: theme.spacing(6),
  },
  error: { color: theme.colors.danger, fontFamily: theme.font.family.bodyMedium, fontSize: theme.font.size.sm, marginBottom: theme.spacing(3) },
  info: { color: theme.colors.success, fontFamily: theme.font.family.bodyMedium, fontSize: theme.font.size.sm, marginBottom: theme.spacing(3) },
  primaryBtn: { marginTop: theme.spacing(2) },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: theme.spacing(5) },
  dividerLine: { flex: 1, height: 1, backgroundColor: theme.colors.border },
  dividerText: { color: theme.colors.textMuted, marginHorizontal: theme.spacing(3), fontSize: theme.font.size.xs },
  guestBtn: { marginTop: theme.spacing(3) },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: theme.spacing(6) },
  footerText: { color: theme.colors.textMuted, fontFamily: theme.font.family.body, fontSize: theme.font.size.sm },
  footerLink: { color: theme.colors.accent, fontFamily: theme.font.family.bodyBold, fontSize: theme.font.size.sm },
});
