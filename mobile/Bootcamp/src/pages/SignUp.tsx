import React, { useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CaretLeftIcon } from 'phosphor-react-native';
import { AxiosError } from 'axios';
import Toast from 'react-native-toast-message';
import FormScreenContainer from '../components/Layout/FormScreenContainer';
import { Title, BodyText, SmallText } from '../components/Ui/Typography';
import { Input } from '../components/Ui/Input';
import { ButtonDefault } from '../components/Ui/CustomButtons';
import { LoginStackParamList } from '../routes/types';
import useAppContext from '../hooks/useAppContext';
import { colors } from '../assets/theme';
import { formatCPF, isValidCPF } from '../utils/cpf';
import { validateEmail, validatePassword, validateName } from '../utils/validation';

type NavProp = StackNavigationProp<LoginStackParamList, 'SignUp'>;

export default function SignUp() {
  const navigation = useNavigation<NavProp>();
  const { auth: { register } } = useAppContext();

  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);

  const [cpf, setCpf] = useState('');
  const [cpfError, setCpfError] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);

  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  function validateForm(): boolean {
    const nErr = validateName(name, true);
    const cErr = !cpf.trim() ? 'O CPF é obrigatório' : !isValidCPF(cpf) ? 'CPF inválido' : null;
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    setNameError(nErr);
    setCpfError(cErr);
    setEmailError(eErr);
    setPasswordError(pErr);
    return !nErr && !cErr && !eErr && !pErr;
  }

  async function handleSignUp() {
    try {
      if (!validateForm()) return;
      await register(name.trim(), cpf, email.trim(), password);
      Toast.show({
        type: 'success',
        text1: 'Conta criada com sucesso!',
        text2: 'Faça login para continuar.',
      });
      navigation.navigate('Login');
    } catch (error) {
      console.log(error);
      
      if (error instanceof AxiosError) {
        //console.log(error.response);
        Toast.show({
          type: 'error',
          text1: 'Erro ao criar conta!',
          text2: error.response?.data?.error || 'Houve um problema ao tentar criar sua conta.',
        });
        return;
      }
      Toast.show({
        type: 'error',
        text1: 'Erro ao criar conta!',
        text2: 'Houve um problema ao tentar criar sua conta.',
      });
    }
  }

  return (
    <FormScreenContainer>
      <View style={styles.container}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <CaretLeftIcon weight="bold" size={24} color={colors.textDisplay} />
        </Pressable>

        <View style={styles.header}>
          <Title>Crie Sua Conta</Title>
          <BodyText>Por favor preencha os dados para prosseguir!</BodyText>
        </View>

        <View style={styles.form}>
          <Input.Root isError={!!nameError}>
            <Input.Label required>Nome Completo</Input.Label>
            <Input.TextInput
              value={name}
              onChangeText={(text) => { setName(text); setNameError(null); }}
              placeholder="Ex.: João Pessoa"
            />
            <Input.ErrorMessage>{nameError}</Input.ErrorMessage>
          </Input.Root>

          <Input.Root isError={!!cpfError}>
            <Input.Label required>CPF</Input.Label>
            <Input.TextInput
              value={cpf}
              onChangeText={(text) => { setCpf(formatCPF(text)); setCpfError(null); }}
              placeholder="Ex.: 111.111.111-11"
              keyboardType="numeric"
            />
            <Input.ErrorMessage>{cpfError}</Input.ErrorMessage>
          </Input.Root>

          <Input.Root isError={!!emailError}>
            <Input.Label required>E-mail</Input.Label>
            <Input.TextInput
              value={email}
              onChangeText={(text) => { setEmail(text); setEmailError(null); }}
              placeholder="Ex.: nome@email.com"
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Input.ErrorMessage>{emailError}</Input.ErrorMessage>
          </Input.Root>

          <Input.Root isError={!!passwordError}>
            <Input.Label required>Senha</Input.Label>
            <Input.TextInput
              value={password}
              onChangeText={(text) => { setPassword(text); setPasswordError(null); }}
              placeholder="Ex.: nome123"
              secureTextEntry
              autoCapitalize="none"
            />
            <Input.ErrorMessage>{passwordError}</Input.ErrorMessage>
          </Input.Root>

          <ButtonDefault
            title="Cadastrar"
            style={styles.authButton}
            onPress={handleSignUp}
          />

          <Pressable 
            style={styles.linkText}
            onPress={() => navigation.goBack()}
          >
            <SmallText>Já possui uma conta?</SmallText>
            <SmallText style={styles.boldLink}>Login</SmallText>
          </Pressable>
        </View>
      </View>
    </FormScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 32,
  },
  backButton: {
    marginTop: 16,
    alignSelf: 'flex-start',
  },
  header: {
    marginTop: 24,
    width: '100%',
    alignItems: 'flex-start',
    gap: 8,
  },
  form: {
    width: '100%',
    marginTop: 24,
    gap: 16,
  },
  authButton: {
    width: '85%',
    alignSelf: 'center',
    marginTop: 16,
  },
  linkText:{
    flexDirection: 'row',
    justifyContent:'center',
    alignItems: 'center',
    gap:4
  },
  boldLink:{
    fontWeight:700
  }
});
