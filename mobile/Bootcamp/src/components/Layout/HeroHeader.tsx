import { CalendarDotsIcon, CaretLeftIcon, GlobeIcon, LockIcon, NotePencilIcon, UsersThreeIcon } from "phosphor-react-native";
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
    onEdit?: () => void;
}

export default function HeroHeader({isPrivate, imageUrl, formattedDate, participantCount, onBack, onEdit}: HeroHeaderProps) {
    const insets = useSafeAreaInsets();

    return (
        <View style={styles.heroContainer}>
            <Image
                source={imageUrl ? { uri: imageUrl } : activityPlaceholder}
                style={styles.heroImage}
                resizeMode="cover"
            />
            <View style={[styles.headerRowIcons, { top: insets.top + 12 }]}>
                <Pressable
                    onPress={onBack}
                    style={[styles.icons]}
                    hitSlop={8}
                >
                    <CaretLeftIcon weight="bold" size={22} color='#000' />
                </Pressable>
                {onEdit && (
                    <Pressable
                        onPress={onEdit}
                        style={[styles.icons]}
                        hitSlop={8}
                    >
                        <NotePencilIcon size={22} color='#000' />
                    </Pressable>
                )}
            </View>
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
    headerRowIcons: {
        width:'100%',
        flexDirection:'row',
        justifyContent: 'space-between',
        position: 'absolute',
        paddingHorizontal:32
    },
    icons: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.75)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    // backButton: {
    //     left: 16,
    // },
    // editButton: {
    //     right: 16,
    // },
    // backButton: {
    //     position: 'absolute',
    //     left: 16,
    //     width: 36,
    //     height: 36,
    //     borderRadius: 18,
    //     backgroundColor: 'rgba(0,0,0,0.35)',
    //     justifyContent: 'center',
    //     alignItems: 'center',
    // },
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