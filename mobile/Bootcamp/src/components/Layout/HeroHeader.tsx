import { CalendarDotsIcon, CaretLeftIcon, GlobeIcon, LockIcon, UsersThreeIcon } from "phosphor-react-native";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { colors } from "../../assets/theme";
import { SmallText } from "../Ui/Typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const activityPlaceholder = require('../../assets/images/activity_placeholder.jpg');

interface HeroHeaderProps {
    isPrivate: boolean;
    imageUrl: string | null;
    formattedDate: string;
    participantCount: number;
    onBack: () => void;
}

export default function HeroHeader({isPrivate, imageUrl, formattedDate, participantCount, onBack}: HeroHeaderProps) {
    const insets = useSafeAreaInsets();

    return (
        <View style={styles.heroContainer}>
            <Image
                source={imageUrl ? { uri: imageUrl } : activityPlaceholder}
                style={styles.heroImage}
                resizeMode="cover"
            />
            <Pressable
                onPress={onBack}
                style={[styles.backButton, { top: insets.top + 12 }]}
                hitSlop={8}
            >
                <CaretLeftIcon size={22} color={colors.white} />
            </Pressable>
            {/* Meta row: data | privacidade | participantes */}
            <View style={[styles.metaRow, {}]}>
                <View style={styles.metaItem}>
                <CalendarDotsIcon size={15} color={colors.brand} />
                <SmallText>{formattedDate}</SmallText>
                </View>
                <SmallText>|</SmallText>
                <View style={styles.metaItem}>
                {isPrivate ? (
                    <LockIcon size={15} color={colors.brand} />
                ) : (
                    <GlobeIcon size={15} color={colors.brand} />
                )}
                <SmallText>
                    {isPrivate ? 'Privado' : 'Público'}
                </SmallText>
                </View>
                <SmallText>|</SmallText>
                <View style={styles.metaItem}>
                <UsersThreeIcon size={15} color={colors.brand} />
                <SmallText>{participantCount}</SmallText>
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    // ── Hero image ────────────────────────────────────────────────────────────
    heroContainer: {
        width: '100%',
        height: 240,
    },
    heroImage: {
        width: '100%',
        height: '100%',
        backgroundColor: colors.surface,
    },
    backButton: {
        position: 'absolute',
        left: 16,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(0,0,0,0.35)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    // ── Meta row ──────────────────────────────────────────────────────────────
    metaRow: {
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 16,
        position:'absolute', 
        height:44, 
        bottom:-1, 
        alignSelf:'center', 
        justifyContent:'center', 
        backgroundColor:'white', 
        borderTopLeftRadius:12, 
        borderTopRightRadius:12
    },
    metaItem: {
        flexDirection:'row',
        gap:6
    },
})