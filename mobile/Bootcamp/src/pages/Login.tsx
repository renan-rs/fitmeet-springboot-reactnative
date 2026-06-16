import { View, StyleSheet, Image, Pressable } from 'react-native'
import React, { useState } from 'react'
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { BodyText, Title, SmallText } from '../components/Ui/Typography';
import { Input } from '../components/Ui/Input';
import { ButtonDefault } from '../components/Ui/CustomButtons';
import Toast from 'react-native-toast-message';
import { AxiosError } from 'axios';
import FormScreenContainer from '../components/Layout/FormScreenContainer';
import useAppContext from '../hooks/useAppContext';
import { LoginStackParamList } from '../routes/types';
import { validateEmail, validatePassword } from '../utils/validation';

const logo = require('../assets/images/logo.png');

export default function Login() {

    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState<string | null>(null);

    const [password, setPassword] = useState('');
    const [passwordError, setPasswordError] = useState<string | null>(null);

    const navigation = useNavigation<StackNavigationProp<LoginStackParamList>>();
    const { auth: { login } } = useAppContext();
    const [loading, setLoading] = useState(false);

    function validateForm(): boolean {
        const eErr = validateEmail(email);
        const pErr = validatePassword(password);
        setEmailError(eErr);
        setPasswordError(pErr);
        return !eErr && !pErr;
    }

    async function handleLogin(){
        try{
            if(!validateForm()) return;
            setLoading(true);
            await login(email, password);

        } catch (error) {
            if(error instanceof AxiosError){
                console.log("Erro ao realizar login:", error.response?.data);
                Toast.show({
                    type: 'error',
                    text1: 'Erro ao realizar login!',
                    text2: error.response?.data?.error || 'Houve um problema ao tentar realizar o login.'
                });
                return;
            }
            Toast.show({
                type: 'error',
                text1: 'Erro ao realizar login!',
                text2: 'Houve um problema ao tentar realizar o login.'
            });
        } finally {
            setLoading(false);
        }
    }

  return (
    <FormScreenContainer>
        <View style={styles.container}>
            <Image source={logo} style={styles.logo} />
            <View style={styles.header}>
                <Title style={{fontSize:28, lineHeight:32}}>Faça login e comece a treinar</Title>
                <BodyText style={{width:256, height:72}}>Encontre parceiros para treinar ao ar livre. Conecte-se e comece agora! 💪</BodyText>
            </View>

            <View style={styles.form}>
                <Input.Root isError={!!emailError}>
                    <Input.Label required>
                        E-mail
                    </Input.Label>
                    <Input.TextInput
                        value={email}
                        onChangeText={(text) => {
                            setEmail(text);
                            setEmailError(null);
                        }}
                        autoCapitalize='none'
                        placeholder='Digite seu e-mail'
                    />
                    <Input.ErrorMessage>{emailError}</Input.ErrorMessage>
                </Input.Root>

                <Input.Root isError={!!passwordError}>
                    <Input.Label required>
                        Senha
                    </Input.Label>
                    <Input.TextInput
                        value={password}
                        onChangeText={(text) => {
                            setPassword(text);
                            setPasswordError(null);
                        }}
                        secureTextEntry
                        autoCapitalize='none'
                        placeholder='Digite sua senha'
                    />
                    <Input.ErrorMessage>{passwordError}</Input.ErrorMessage>
                </Input.Root>
                
                <ButtonDefault
                    title={loading ? 'Acessando...' : 'Entrar'}
                    style={styles.authButton}
                    onPress={handleLogin}
                    disabled={loading}
                />

                <Pressable
                    style={styles.linkText}
                    onPress={() => navigation.navigate('SignUp')}
                >
                    <SmallText>Ainda não tem uma conta?</SmallText>
                    <SmallText style={styles.boldLink}>Cadastre-se</SmallText>
                </Pressable>
            </View>
        </View>
    </FormScreenContainer>
  )
}

const styles = StyleSheet.create({
    container: {
        padding:32,
    },
    logo: {
        width:111,
        height:40,
        alignSelf: 'center',
        marginTop: 95
    },
    header: {
        marginTop:45,
        width: '100%',
        alignItems: 'flex-start',
        gap:7
    },
    form: {
        width: '100%',
        marginTop: 26,
        gap: 16
    },
    authButton: {
        width:'85%',
        alignSelf:'center',
        marginTop:35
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