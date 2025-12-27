import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import React, { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useStore } from '@/src/store/useStore';

export function GlobalHeader() {
    const [menuVisible, setMenuVisible] = useState(false);

    const storeTheme = useStore((state) => state.theme);
    const setTheme = useStore((state) => state.setTheme);
    const users = useStore((state) => state.users);
    const activeUserId = useStore((state) => state.activeUserId);
    const updateUserName = useStore((state) => state.updateUserName);
    const switchUser = useStore((state) => state.switchUser);
    const createUser = useStore((state) => state.createUser);
    const deleteUser = useStore((state) => state.deleteUser);
    const notificationsEnabled = useStore((state) => state.notificationsEnabled);
    const setNotificationsEnabled = useStore((state) => state.setNotificationsEnabled);

    const activeUser = users.find(u => u.id === activeUserId);
    const systemColorScheme = useColorScheme() ?? 'light';
    const colorScheme = storeTheme === 'system' ? systemColorScheme : storeTheme;

    const [editingName, setEditingName] = useState(activeUser?.name || '');

    const handleSaveName = () => {
        if (editingName.trim() && activeUserId) {
            updateUserName(activeUserId, editingName.trim());
        }
    };

    const handleCreateUser = () => {
        const name = `Usuario ${users.length + 1}`;
        createUser(name);
        setEditingName(name);
    };

    const toggleTheme = () => {
        const nextTheme = colorScheme === 'dark' ? 'light' : 'dark';
        setTheme(nextTheme);
    };

    const handleDeleteUser = (userId: string, userName: string) => {
        if (users.length <= 1) {
            Alert.alert('Error', 'No puedes eliminar el único usuario existente.');
            return;
        }

        Alert.alert(
            'Eliminar Usuario',
            `¿Estás seguro de que deseas eliminar a "${userName}"? Se borrarán todos sus datos permanentemente.`,
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: () => deleteUser(userId)
                }
            ]
        );
    };

    return (
        <View style={styles.headerContainer}>
            <Text style={styles.brandText}>Paydeck</Text>

            <Pressable onPress={() => {
                setEditingName(activeUser?.name || '');
                setMenuVisible(true);
            }} style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}>
                <View style={styles.userIconContainer}>
                    <FontAwesome name="user-circle" size={28} color={Colors[colorScheme].text} />
                </View>
            </Pressable>

            <Modal
                animationType="fade"
                transparent={true}
                visible={menuVisible}
                onRequestClose={() => {
                    handleSaveName();
                    setMenuVisible(false);
                }}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => {
                        handleSaveName();
                        setMenuVisible(false);
                    }}
                >
                    <View style={[styles.menuContainer, { backgroundColor: colorScheme === 'dark' ? '#1e293b' : '#fff' }]}>
                        <SafeAreaView edges={['top']} style={{ flex: 1 }}>
                            <View style={styles.menuHeader}>
                                <TextInput
                                    value={editingName}
                                    onChangeText={setEditingName}
                                    onBlur={handleSaveName}
                                    placeholder="Nombre de usuario"
                                    placeholderTextColor="#9ca3af"
                                    style={[styles.nameInput, { color: Colors[colorScheme].text }]}
                                />
                                <Pressable onPress={() => {
                                    handleSaveName();
                                    setMenuVisible(false);
                                }}>
                                    <FontAwesome name="close" size={20} color={Colors[colorScheme].text} />
                                </Pressable>
                            </View>

                            <ScrollView style={styles.menuList} showsVerticalScrollIndicator={false}>
                                <Text style={[styles.sectionTitle, { color: colorScheme === 'dark' ? '#94a3b8' : '#64748b' }]}>Preferencias</Text>
                                <MenuOption
                                    icon={colorScheme === 'dark' ? "sun-o" : "moon-o"}
                                    label={colorScheme === 'dark' ? "Modo Claro" : "Modo Oscuro"}
                                    onPress={() => {
                                        toggleTheme();
                                    }}
                                    colorScheme={colorScheme}
                                />

                                <MenuToggle
                                    icon="bell-o"
                                    label="Notificaciones"
                                    value={notificationsEnabled}
                                    onValueChange={setNotificationsEnabled}
                                    colorScheme={colorScheme}
                                />

                                <View style={styles.separator} />

                                <View style={styles.sectionHeader}>
                                    <Text style={[styles.sectionTitle, { color: colorScheme === 'dark' ? '#94a3b8' : '#64748b' }]}>Cambiar Usuario</Text>
                                    <TouchableOpacity onPress={handleCreateUser} style={styles.createUserButton}>
                                        <FontAwesome name="plus-circle" size={20} color="#2563eb" />
                                    </TouchableOpacity>
                                </View>

                                {users.map((user) => (
                                    <TouchableOpacity
                                        key={user.id}
                                        style={[
                                            styles.userOption,
                                            activeUserId === user.id && styles.activeUserOption
                                        ]}
                                        onPress={() => {
                                            switchUser(user.id);
                                            setMenuVisible(false);
                                        }}
                                    >
                                        <FontAwesome
                                            name="user"
                                            size={16}
                                            color={activeUserId === user.id ? "#2563eb" : Colors[colorScheme].text}
                                            style={{ marginRight: 12 }}
                                        />
                                        <Text style={[
                                            styles.userLabel,
                                            { color: Colors[colorScheme].text },
                                            activeUserId === user.id && styles.activeUserText
                                        ]}>
                                            {user.name}
                                        </Text>

                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 'auto' }}>
                                            {activeUserId === user.id && (
                                                <FontAwesome name="check" size={14} color="#2563eb" style={{ marginRight: 15 }} />
                                            )}
                                            <TouchableOpacity
                                                onPress={() => handleDeleteUser(user.id, user.name)}
                                                style={{ padding: 5 }}
                                            >
                                                <FontAwesome name="trash" size={16} color="#ef4444" />
                                            </TouchableOpacity>
                                        </View>
                                    </TouchableOpacity>
                                ))}

                                <View style={{ height: 40 }} />
                            </ScrollView>
                        </SafeAreaView>
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}

interface MenuOptionProps {
    icon: React.ComponentProps<typeof FontAwesome>['name'];
    label: string;
    onPress: () => void;
    colorScheme: 'light' | 'dark';
    destructive?: boolean;
}

function MenuOption({ icon, label, onPress, colorScheme, destructive = false }: MenuOptionProps) {
    const textColor = destructive ? '#ef4444' : Colors[colorScheme].text;

    return (
        <TouchableOpacity style={styles.menuOption} onPress={onPress}>
            <FontAwesome
                name={icon}
                size={20}
                color={textColor}
                style={styles.optionIcon}
            />
            <Text style={[
                styles.optionLabel,
                { color: textColor }
            ]}>
                {label}
            </Text>
        </TouchableOpacity>
    );
}

interface MenuToggleProps {
    icon: React.ComponentProps<typeof FontAwesome>['name'];
    label: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
    colorScheme: 'light' | 'dark';
}

function MenuToggle({ icon, label, value, onValueChange, colorScheme }: MenuToggleProps) {
    const textColor = Colors[colorScheme].text;

    return (
        <View style={styles.menuOption}>
            <FontAwesome
                name={icon}
                size={20}
                color={textColor}
                style={styles.optionIcon}
            />
            <Text style={[
                styles.optionLabel,
                { color: textColor, flex: 1 }
            ]}>
                {label}
            </Text>
            <Switch
                value={value}
                onValueChange={onValueChange}
                trackColor={{ false: '#94a3b8', true: '#2563eb' }}
                thumbColor="#f8fafc"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: 16,
        height: 60,
    },
    brandText: {
        fontSize: 24,
        fontWeight: '800',
        color: '#2563eb', // text-blue-600
        letterSpacing: -0.5,
    },
    userIconContainer: {
        padding: 4,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-start',
        alignItems: 'flex-end',
    },
    menuContainer: {
        width: '75%',
        height: '100%',
        paddingHorizontal: 20,
        shadowColor: '#000',
        shadowOffset: { width: -2, height: 0 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 5,
    },
    menuHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 20,
        borderBottomWidth: 0.5,
        borderBottomColor: '#334155',
    },
    nameInput: {
        fontSize: 18,
        fontWeight: 'bold',
        flex: 1,
        marginRight: 10,
        paddingVertical: 4,
    },
    menuList: {
        marginTop: 10,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 20,
        marginBottom: 10,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 10,
        marginTop: 10,
    },
    createUserButton: {
        padding: 4,
    },
    menuOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
    },
    optionIcon: {
        width: 30,
        marginRight: 10,
    },
    optionLabel: {
        fontSize: 16,
        fontWeight: '500',
    },
    userOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderRadius: 12,
        marginBottom: 4,
    },
    activeUserOption: {
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
    },
    userLabel: {
        fontSize: 15,
        fontWeight: '500',
    },
    activeUserText: {
        color: '#2563eb',
        fontWeight: 'bold',
    },
    separator: {
        height: 1,
        backgroundColor: '#334155',
        marginVertical: 15,
        opacity: 0.2,
    },
});
