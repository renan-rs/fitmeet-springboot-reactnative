import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CaretLeftIcon } from 'phosphor-react-native';
import { Title } from '../Ui/Typography';

interface CommonHeaderProps {
  title?: string;
  onBack?: () => void;
  rightContent?: React.ReactNode;
  color?: string | '#000000';
  customHeight?: number;
}

export default function CommonHeader({ title, onBack, rightContent, color, customHeight }: CommonHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.headerContent, { paddingTop: insets.top, height: customHeight || 120 }]}>
      <View style={[styles.side, styles.sideLeft]}>
        {onBack && (
          <Pressable onPress={onBack} hitSlop={8}>
            <CaretLeftIcon weight="bold" size={24} color={color} />
          </Pressable>
        )}
      </View>

      {title && (
        <Title style={styles.title}>{title}</Title>
      )}

      <View style={[styles.side, styles.sideRight]}>
        {rightContent}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContent: {
    backgroundColor: 'transparent',
    width: '100%',
    //height: 120,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  side: {
    width: 64,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    // borderWidth:1
  },
  sideLeft: {
    justifyContent:'flex-start'

  },
  sideRight: {
    flexDirection:'row',
    justifyContent: 'flex-end',
    gap: 16,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    paddingTop:4
    // borderWidth:1,
  },
});
