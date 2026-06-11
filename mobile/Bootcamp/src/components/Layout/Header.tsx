import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../assets/theme";
import AppContext from "../../contexts/AppContext";
import { useEffect } from "react";
import Toast from "react-native-toast-message";
import { AppState } from "../../contexts/state";


export default function CustomHeader() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[
      styles.headerBackground, 
      { paddingTop: insets.top } // Extends background to top, pads content
    ]}>
      <View style={styles.headerContent}>
        <Text style={styles.headerTitle}>Header</Text>
      </View>
      <Pressable
          style={{width:100, height:44, borderWidth: 1, borderColor: '#000'}}
      >
          <Text>
              Logout
          </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
    headerBackground: {
      height:137,
      backgroundColor: colors.brand, // The background color extending under the status bar
      borderBottomLeftRadius:32,
      borderBottomRightRadius:32
    },
    headerContent: {
      height: 56, // Standard header action area height
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerTitle: {
      color: '#fff',
      fontSize: 18,
      fontWeight: 'bold',
    },
});