import { StyleSheet, View } from 'react-native';

interface ContainerProps {
    children?: React.ReactNode;
}

export default function Container({ children }: ContainerProps) {
    return (
        <View style={styles.container}>
            {
                children
            }
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        //paddingHorizontal: 16,
    }
});