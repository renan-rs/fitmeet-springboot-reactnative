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

type NavProp = StackNavigationProp<LoginStackParamList, 'SignUp'>;

export default function SignUp() {
  const navigation = useNavigation<NavProp>();
  const { auth: { register } } = useAppContext();

  const [name, setName] = useState('');
  const [nameError, setNameError] = useState(false);

  const [cpf, setCpf] = useState('');
  const [cpfError, setCpfError] = useState(false);

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState(false);

  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState(false);

  function validateForm(): boolean {
    let isValid = true;
    if (name.trim() === '') { setNameError(true); isValid = false; }
    if (cpf.trim() === '') { setCpfError(true); isValid = false; }
    if (email.trim() === '') { setEmailError(true); isValid = false; }
    if (password.trim() === '') { setPasswordError(true); isValid = false; }
    return isValid;
  }

  async function handleSignUp() {
    try {
      if (!validateForm()) return;
      await register(name, cpf, email, password);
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
          <Input.Root isError={nameError}>
            <Input.Label required>Nome Completo</Input.Label>
            <Input.TextInput
              value={name}
              onChangeText={(text) => { setName(text); setNameError(false); }}
              placeholder="Ex.: João Pessoa"
            />
            <Input.ErrorMessage>O nome é obrigatório</Input.ErrorMessage>
          </Input.Root>

          <Input.Root isError={cpfError}>
            <Input.Label required>CPF</Input.Label>
            <Input.TextInput
              value={cpf}
              onChangeText={(text) => { setCpf(text); setCpfError(false); }}
              placeholder="Ex.: 111.111.111-11"
              keyboardType="numeric"
            />
            <Input.ErrorMessage>O CPF é obrigatório</Input.ErrorMessage>
          </Input.Root>

          <Input.Root isError={emailError}>
            <Input.Label required>E-mail</Input.Label>
            <Input.TextInput
              value={email}
              onChangeText={(text) => { setEmail(text); setEmailError(false); }}
              placeholder="Ex.: nome@email.com"
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Input.ErrorMessage>O e-mail é obrigatório</Input.ErrorMessage>
          </Input.Root>

          <Input.Root isError={passwordError}>
            <Input.Label required>Senha</Input.Label>
            <Input.TextInput
              value={password}
              onChangeText={(text) => { setPassword(text); setPasswordError(false); }}
              placeholder="Ex.: nome123"
              secureTextEntry
              autoCapitalize="none"
            />
            <Input.ErrorMessage>A senha é obrigatória</Input.ErrorMessage>
          </Input.Root>

          <ButtonDefault
            title="cadastrar"
            style={styles.authButton}
            onPress={handleSignUp}
          />

          <Pressable onPress={() => navigation.goBack()}>
            <SmallText style={styles.loginLink}>Já possui uma conta? Login</SmallText>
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
  loginLink: {
    textAlign: 'center',
  },
});
