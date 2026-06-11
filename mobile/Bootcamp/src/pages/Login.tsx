import { View, StyleSheet, Image, Pressable, Text } from 'react-native'
import React, { useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context';
import { BodyText, Title } from '../components/Ui/Typography';
import { Input } from '../components/Ui/Input';
import { typography } from '../assets/theme';
import { ButtonDefault } from '../components/Ui/CustomButtons';
import { AddressBookIcon } from 'phosphor-react-native';
import Toast from 'react-native-toast-message';
import { LoginRequestBody } from '../types/LoginRequestBody';
import api, { getHeaders } from '../api/api';
import { Axios, AxiosError } from 'axios';
import FormScreenContainer from '../components/Layout/FormScreenContainer';
import useAppContext from '../hooks/useAppContext';

const logo = require('../assets/images/logo.png');

export default function Login() {

    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState(false);

    const [password, setPassword] = useState('');
    const [passwordError, setPasswordError] = useState(false);

    const { auth: { login, user } } = useAppContext();

    function validateForm(){
        let isValid = true;

        if(email.trim() === ''){
            setEmailError(true);
            isValid = false;
        }

        if(password.trim() === ''){
            setPasswordError(true);
            isValid = false;
        }

        return isValid;
    }

    async function handleLogin(){
        try{
            if(!validateForm()) return;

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
                <Input.Root isError={emailError}>
                    <Input.Label required>
                        E-mail
                    </Input.Label>
                    <Input.TextInput 
                        value={email}
                        onChangeText={(text) => {
                            setEmail(text);
                            setEmailError(false);
                        }}
                        autoCapitalize='none'
                        placeholder='Digite seu e-mail'
                    />
                    <Input.ErrorMessage>
                        O e-mail é obrigatório
                    </Input.ErrorMessage>
                </Input.Root>

                <Input.Root isError={passwordError}>
                    <Input.Label required>
                        Senha
                    </Input.Label>
                    <Input.TextInput 
                        value={password}
                        onChangeText={(text) => {
                            setPassword(text);
                            setPasswordError(false);
                        }}
                        secureTextEntry
                        autoCapitalize='none'
                        placeholder='Digite sua senha'
                    />
                    <Input.ErrorMessage>
                        A senha é obrigatória
                    </Input.ErrorMessage>
                </Input.Root>
                
                <ButtonDefault 
                    title='Entrar' 
                    style={styles.authButton}
                    onPress={handleLogin}
                />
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
    }
});