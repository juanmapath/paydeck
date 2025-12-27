import { useStore } from '@/src/store/useStore';
import { Check, Edit2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';

export const TotalBalance = () => {
    const activeUser = useStore((state) => state.users.find(u => u.id === state.activeUserId));
    const setBalance = useStore((state) => state.setBalance);

    if (!activeUser) return null;
    const { balance, instances } = activeUser;
    const [isEditing, setIsEditing] = useState(false);
    const [tempBalance, setTempBalance] = useState(balance.toString());

    // Calculate Financials for Current Month
    const now = new Date();
    const currentMonthInstances = instances.filter(i => {
        const d = new Date(i.nextPaymentDate);
        return d.getMonth() === now.getMonth() &&
            d.getFullYear() === now.getFullYear();
    });

    const currentMonthTotal = currentMonthInstances.reduce((sum, i) => sum + i.amount, 0);
    const paidAmount = currentMonthInstances
        .filter(i => i.isPaid)
        .reduce((sum, i) => sum + i.amount, 0);
    const pendingAmount = currentMonthInstances
        .filter(i => !i.isPaid)
        .reduce((sum, i) => sum + i.amount, 0);

    const freeAmount = balance - currentMonthTotal;

    const handleSave = () => {
        const value = parseFloat(tempBalance);
        if (!isNaN(value)) {
            setBalance(value);
        }
        setIsEditing(false);
    };

    const handleEdit = () => {
        setTempBalance(balance.toString());
        setIsEditing(true);
    };

    return (
        <View className="mb-1">
            {/* MAIN BALANCE CARD */}
            <View className="p-4 rounded-2xl shadow-lg bg-blue-600 mb-2">
                <Text className="text-blue-100 text-xs font-medium uppercase tracking-wider mb-1">
                    Saldo Base Mensual
                </Text>

                <View className="flex-row items-center justify-between">
                    {isEditing ? (
                        <View className="flex-row items-center flex-1 justify-between">
                            <TextInput
                                value={tempBalance}
                                onChangeText={setTempBalance}
                                keyboardType="numeric"
                                autoFocus
                                className="text-2xl font-bold text-white flex-1 mr-2 border-b border-white/50 pb-1"
                            />
                            <TouchableOpacity onPress={handleSave} className="bg-white/20 p-2 rounded-full">
                                <Check size={24} color="white" />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View className="flex-row items-center flex-1 justify-between">
                            <Text className="text-2xl font-bold text-white mr-3">
                                ${balance.toLocaleString('es-CO')}
                            </Text>
                            <TouchableOpacity onPress={handleEdit} className="bg-white/20 p-2 rounded-full">
                                <Edit2 size={20} color="white" />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>

            {/* FINANCIAL SUMMARY */}
            <View className="flex-row space-x-2 gap-2">
                {/* PAID */}
                <View className="flex-1 pt-1 px-2">
                    <Text className="text-green-200 text-[10px] font-bold uppercase mb-1">Pagados</Text>
                    <Text className="text-gray-500 text-base line-through font-bold">
                        ${paidAmount.toLocaleString('es-CO')}
                    </Text>
                </View>

                {/* TO PAY (PENDING) */}
                <View className="flex-1 pt-1 px-2">
                    <Text className="text-red-200 text-[10px] font-bold uppercase mb-1">Por Pagar</Text>
                    <Text className="text-blue-200 text-base font-bold">
                        ${pendingAmount.toLocaleString('es-CO')}
                    </Text>
                </View>

                {/* FREE */}
                <View className="flex-1 pt-1 px-2 rounded-xl border border-green-100 shadow-sm">
                    <Text className="text-green-600 text-[10px] font-bold uppercase mb-1">Libre</Text>
                    <Text className="text-green-200 text-base font-bold">
                        ${freeAmount.toLocaleString('es-CO')}
                    </Text>
                </View>
            </View>
        </View>
    );
};
