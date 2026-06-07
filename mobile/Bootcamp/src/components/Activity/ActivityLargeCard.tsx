import { View, Text, StyleSheet, Image, ImageSourcePropType, Pressable, PressableProps } from 'react-native'
import React from 'react'
import { LabelText, SmallText } from '../Ui/Typography'
import { CalendarDotsIcon, LockSimpleIcon, UsersThreeIcon } from 'phosphor-react-native'
import { colors } from '../../assets/theme'

interface ActivityCardProps extends PressableProps{
  isPrivate?: boolean
  imageSource: ImageSourcePropType
  title: string
}

export default function ActivityLargeCard({isPrivate, imageSource, title, ...rest}: ActivityCardProps) {
  return (
    <Pressable 
      onPress={() => console.log('Activity pressed')}
      style={styles.cardContainer}
      {...rest}
    >
      <View style={styles.cardImageContainer}>
        {isPrivate && (
          <View style={styles.circlePrivateIcon}>
            <LockSimpleIcon size={16} color='white' />
          </View>
        )}
        <Image 
          source={imageSource}
          style={{width:'100%', height: '100%', borderRadius:8}}
          resizeMode='cover'
          alt={title}
        />
      </View>
      <View style={styles.cardDescription}>
        <LabelText style={{color:'#191919'}}>{title}</LabelText>
        <View style={styles.cardDescriptionDateCount}>
          <View style={styles.cardInfoGroup}>
            <CalendarDotsIcon size={20} color={colors.brand}/>
            <SmallText>28/01/2025 08:00</SmallText>
          </View>
          <SmallText>|</SmallText>
          <View style={styles.cardInfoGroup}>
            <UsersThreeIcon size={20} color={colors.brand}/>
            <SmallText>4</SmallText>
          </View>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
    cardContainer:{
      flexDirection:'column', 
      gap:16,
    },
    cardImageContainer:{
      height:160, 
      position:'relative', 
      justifyContent:'center', 
      alignItems:'center'
    },
    cardDescription:{
      flexDirection:'column',
      gap:12
    },
    cardDescriptionDateCount: {
      flexDirection:'row', 
      alignItems:'center', 
      gap:12
    },
    cardInfoGroup: {
      flexDirection:'row', 
      alignItems:'center', 
      gap:6
    },
    circlePrivateIcon:{
      width: 28,
      height: 28,
      borderRadius: 28 / 2,
      backgroundColor: colors.brand,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'absolute',
      zIndex:10,
      top:6,
      left:6
    }
})