import React, { useState } from "react"
import { StyleSheet, Text, TextInput, TextInputProps, View, ViewProps } from "react-native"
import { colors, typography } from "../../assets/theme";
import { LabelText } from "./Typography";

interface InputProps extends ViewProps{
    children: React.ReactElement<InputLabelProps | InputTextInputProps | InputErrorMessageProps> | React.ReactElement<InputLabelProps | InputTextInputProps | InputErrorMessageProps>[];
    isError?: boolean;
}

function InputRoot({children, isError ,...rest}: InputProps){
    return (
        <View 
            {...rest}
            style={{gap:6}}
        >
            {
                React.Children.map(children, child => {
                    if(React.isValidElement(child)) {
                        return React.cloneElement(child, {isError})
                    }
                    return child;
                })
            }
        </View>
    )
}

interface InputLabelProps{
    children: React.ReactNode;
    isError?: boolean;
    required?: boolean;
}

function InputLabel({isError, required, children}: InputLabelProps) {
    return (
        <Text style={[
                typography.labelText,
                isError && styles.labelError
            ]}
        >
            {children}
            {required && <Text style={styles.required}> *</Text>}
        </Text>
    )
}

interface InputTextInputProps extends TextInputProps{
    isError?: boolean;
}

function InputTextInput({isError, style, ...rest}: InputTextInputProps){

    const [isFocused, setIsFocused] = useState(false);

    return (
        <TextInput
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholderTextColor={
                isError ? colors.danger : colors.textHint
            }
            style={[
                typography.bodyText,
                styles.textInput,
                isFocused && styles.textInputFocused,
                isError && styles.textInputError,
                {...style}
            ]}
            {...rest}
        >

        </TextInput>
    )
}

interface InputErrorMessageProps{
    children: React.ReactNode;
    isError?: boolean;
}

function InputErrorMessage({isError, children}: InputErrorMessageProps){
    return (
        <View>
            { 
                isError && (
                    <LabelText style={styles.labelError}>
                        {children}
                    </LabelText> 
                )
            }
            
        </View>
    )
}

export const Input = {
  Root: InputRoot,
  Label: InputLabel,
  TextInput: InputTextInput,
  ErrorMessage: InputErrorMessage
}

const styles = StyleSheet.create({
    label: {

    },
    labelError: {
        color: colors.danger
    },
    required: {
        color: colors.danger
    },
    textInput: {
        width: '100%',
        height: 56,
        justifyContent: 'center',
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.inputBorder,
        borderRadius: 8,
        paddingHorizontal: 20,
    },
    textInputFocused: {
        borderColor: '#D4D4D4'
    },
    textInputError: {
        borderColor: colors.danger
    }
});