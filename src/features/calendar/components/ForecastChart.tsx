import { useStore } from '@/src/store/useStore';
import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

export const ForecastChart = () => {
    const [viewMode, setViewMode] = useState<'monthly' | 'cumulative'>('monthly');
    const activeUser = useStore((state) => state.users.find(u => u.id === state.activeUserId));
    if (!activeUser) return null;

    const { balance, instances } = activeUser;
    const now = new Date();

    // Logic for 5 bars:
    // Try to include 1 past month if it has data, otherwise show 4 future months.
    const pastDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const hasPastInstances = instances.some(inst => {
        const d = new Date(inst.nextPaymentDate);
        return d.getMonth() === pastDate.getMonth() && d.getFullYear() === pastDate.getFullYear();
    });

    const startOffset = hasPastInstances ? -1 : 0;
    const endOffset = startOffset + 5;

    // Generate month labels and values
    const chartData = [];
    let runningTotal = 0;
    for (let i = startOffset; i < endOffset; i++) {
        const targetDate = new Date(now.getFullYear(), now.getMonth() + i, 1);
        const monthLabel = targetDate.toLocaleString('es-CO', { month: 'short' }).toUpperCase();

        const isPastOrCurrent = i <= 0;
        const monthInstances = instances.filter(inst => {
            const d = new Date(inst.nextPaymentDate);
            return d.getMonth() === targetDate.getMonth() && d.getFullYear() === targetDate.getFullYear();
        });

        const totalToPay = monthInstances.reduce((sum, inst) => sum + inst.amount, 0);
        const totalPaid = monthInstances.filter(inst => inst.isPaid).reduce((sum, inst) => sum + inst.amount, 0);

        // Calculation: 
        // Past/Current: Saldo - Pagado
        // Future: Saldo - (TotalToPay - TotalPaid)
        const value = isPastOrCurrent ? (balance - totalPaid) : (balance - (totalToPay - totalPaid));
        const monthSaving = Math.max(0, value);
        runningTotal += monthSaving;

        chartData.push({
            label: monthLabel,
            value: monthSaving,
            cumulative: runningTotal,
            isCurrent: i === 0
        });
    }

    const isMonthly = viewMode === 'monthly';
    const maxVal = Math.max(...chartData.map(d => isMonthly ? d.value : d.cumulative), 1);
    const barWidth = 32;

    return (
        <View className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 mb-6">
            <View className="flex-row items-center justify-between mb-8">
                <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                    {isMonthly ? 'Pronóstico de Ahorro Mensual' : 'Pronóstico de Ahorro Acumulado'}
                </Text>

                <View className="flex-row bg-slate-800/80 p-1 rounded-xl">
                    <TouchableOpacity
                        onPress={() => setViewMode('monthly')}
                        className={`px-3 py-1.5 rounded-lg ${isMonthly ? 'bg-blue-600' : ''}`}
                    >
                        <Text className={`text-[10px] font-bold ${isMonthly ? 'text-white' : 'text-slate-400'}`}>Mes</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setViewMode('cumulative')}
                        className={`px-3 py-1.5 rounded-lg ${!isMonthly ? 'bg-indigo-600' : ''}`}
                    >
                        <Text className={`text-[10px] font-bold ${!isMonthly ? 'text-white' : 'text-slate-400'}`}>Acumum.</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View className="flex-row items-end justify-between h-44">
                {chartData.map((data, idx) => {
                    const val = isMonthly ? data.value : data.cumulative;
                    const barHeight = (val / maxVal) * 120;

                    return (
                        <View key={idx} className="items-center">
                            <Text className={`text-[9px] font-bold mb-2 ${data.isCurrent ? 'text-blue-400' : 'text-slate-500'}`}>
                                ${(val / 1000).toFixed(0)}k
                            </Text>
                            <View
                                style={{ height: Math.max(4, barHeight), width: barWidth }}
                                className={`rounded-t-lg ${isMonthly
                                    ? (data.isCurrent ? 'bg-blue-500' : 'bg-blue-600/30')
                                    : (data.isCurrent ? 'bg-indigo-500' : 'bg-indigo-600/30')
                                    }`}
                            />
                            <Text className={`text-[9px] mt-2 font-bold ${data.isCurrent ? 'text-white' : 'text-slate-500'}`}>
                                {data.label}
                            </Text>
                        </View>
                    );
                })}
            </View>
        </View>
    );
};
