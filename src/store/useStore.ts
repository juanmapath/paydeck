import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type RecurrenceType = 'monthly' | 'bimonthly' | 'semestral' | 'annual';

export interface CommitmentFamily {
    id: string;
    title: string;
    icon: string;
    recurrence: RecurrenceType;
    reminderDays: number; // 1, 2, or 3
    notes?: string;
}

export interface CommitmentInstance {
    id: string;
    familyId: string;
    amount: number;
    nextPaymentDate: string; // ISO Date string
    isPaid: boolean;
    notificationId?: string; // Optional ID from expo-notifications
}

export interface UserProfile {
    id: string;
    name: string;
    balance: number;
    families: CommitmentFamily[];
    instances: CommitmentInstance[];
}

interface AppState {
    users: UserProfile[];
    activeUserId: string;
    theme: 'light' | 'dark' | 'system';
    setTheme: (theme: 'light' | 'dark' | 'system') => void;
    notificationsEnabled: boolean;
    setNotificationsEnabled: (enabled: boolean) => void;
    // User Actions
    updateUserName: (userId: string, name: string) => void;
    switchUser: (userId: string) => void;
    createUser: (name: string) => void;
    deleteUser: (userId: string) => void;
    // Data Actions (operating on active user)
    setBalance: (amount: number) => void;
    addFamilyWithInstances: (family: CommitmentFamily, instances: CommitmentInstance[]) => void;
    removeInstance: (id: string) => void;
    removeFamily: (familyId: string) => void;
    updateFamily: (id: string, updates: Partial<CommitmentFamily>) => void;
    updateInstance: (id: string, updates: Partial<CommitmentInstance>) => void;
    togglePaid: (instanceId: string) => void;
}

const DEFAULT_USER_ID = 'default-user-1';

export const useStore = create<AppState>()(
    persist(
        (set) => ({
            users: [
                {
                    id: DEFAULT_USER_ID,
                    name: 'Usuario Principal',
                    balance: 0,
                    families: [],
                    instances: [],
                }
            ],
            activeUserId: DEFAULT_USER_ID,
            theme: 'dark',
            setTheme: (theme) => set({ theme }),
            notificationsEnabled: true,
            setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),

            updateUserName: (userId, name) =>
                set((state) => ({
                    users: state.users.map((u) => u.id === userId ? { ...u, name } : u)
                })),

            switchUser: (userId) => set({ activeUserId: userId }),

            createUser: (name) => {
                const newUser: UserProfile = {
                    id: Math.random().toString(36).substring(7),
                    name,
                    balance: 0,
                    families: [],
                    instances: [],
                };
                set((state) => ({
                    users: [...state.users, newUser],
                    activeUserId: newUser.id
                }));
            },

            deleteUser: (userId) =>
                set((state) => {
                    if (state.users.length <= 1) return state; // Prevent deleting the last user

                    const newUsers = state.users.filter((u) => u.id !== userId);
                    let newActiveId = state.activeUserId;

                    // If we are deleting the active user, switch to another one
                    if (state.activeUserId === userId) {
                        newActiveId = newUsers[0].id;
                    }

                    return {
                        users: newUsers,
                        activeUserId: newActiveId,
                    };
                }),

            setBalance: (amount) =>
                set((state) => ({
                    users: state.users.map((u) =>
                        u.id === state.activeUserId ? { ...u, balance: amount } : u
                    )
                })),

            addFamilyWithInstances: (family, newInstances) =>
                set((state) => ({
                    users: state.users.map((u) =>
                        u.id === state.activeUserId
                            ? { ...u, families: [...u.families, family], instances: [...u.instances, ...newInstances] }
                            : u
                    )
                })),

            removeInstance: (id) =>
                set((state) => ({
                    users: state.users.map((u) =>
                        u.id === state.activeUserId
                            ? { ...u, instances: u.instances.filter((i) => i.id !== id) }
                            : u
                    )
                })),

            removeFamily: (familyId) =>
                set((state) => ({
                    users: state.users.map((u) =>
                        u.id === state.activeUserId
                            ? {
                                ...u,
                                families: u.families.filter((f) => f.id !== familyId),
                                instances: u.instances.filter((i) => i.familyId !== familyId)
                            }
                            : u
                    )
                })),

            updateFamily: (id, updates) =>
                set((state) => ({
                    users: state.users.map((u) =>
                        u.id === state.activeUserId
                            ? {
                                ...u,
                                families: u.families.map((f) => f.id === id ? { ...f, ...updates } : f)
                            }
                            : u
                    )
                })),

            updateInstance: (id, updates) =>
                set((state) => ({
                    users: state.users.map((u) =>
                        u.id === state.activeUserId
                            ? {
                                ...u,
                                instances: u.instances.map((i) => i.id === id ? { ...i, ...updates } : i)
                            }
                            : u
                    )
                })),

            togglePaid: (id) =>
                set((state) => ({
                    users: state.users.map((u) =>
                        u.id === state.activeUserId
                            ? {
                                ...u,
                                instances: u.instances.map((i) => i.id === id ? { ...i, isPaid: !i.isPaid } : i)
                            }
                            : u
                    )
                })),
        }),
        {
            name: 'paydeck-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
