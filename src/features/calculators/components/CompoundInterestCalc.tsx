import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';

export const CompoundInterestCalc = () => {
    const [initial, setInitial] = useState('');
    const [monthly, setMonthly] = useState('');
    const [rate, setRate] = useState('');
    const [years, setYears] = useState('');

    const calculate = () => {
        const p = parseFloat(initial);
        const pmt = parseFloat(monthly);
        const r = parseFloat(rate) / 100 / 12; // Monthly rate
        const n = parseFloat(years) * 12; // Total months

        if (isNaN(p) || isNaN(pmt) || isNaN(r) || isNaN(n)) return null;

        // Final Amount = P * (1 + r)^n + PMT * [(1 + r)^n - 1] / r
        const principalGrowth = p * Math.pow(1 + r, n);
        const contributionGrowth = pmt * (Math.pow(1 + r, n) - 1) / r;
        const total = principalGrowth + contributionGrowth;
        const totalInvested = p + (pmt * n);
        const totalEarnings = total - totalInvested;

        return { total, totalInvested, totalEarnings };
    };

    const result = calculate();

    return (
        <ScrollView className="flex-1 px-4 py-6" showsVerticalScrollIndicator={false}>
            <View className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 space-y-4">
                <View>
                    <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Capital Inicial</Text>
                    <TextInput
                        value={initial}
                        onChangeText={setInitial}
                        keyboardType="numeric"
                        placeholder="$ 0.00"
                        placeholderTextColor="#475569"
                        className="bg-slate-800/50 text-white p-4 rounded-xl border border-slate-700 font-bold"
                    />
                </View>

                <View>
                    <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Aporte Mensual</Text>
                    <TextInput
                        value={monthly}
                        onChangeText={setMonthly}
                        keyboardType="numeric"
                        placeholder="$ 0.00"
                        placeholderTextColor="#475569"
                        className="bg-slate-800/50 text-white p-4 rounded-xl border border-slate-700 font-bold"
                    />
                </View>

                <View className="flex-row gap-4">
                    <View className="flex-1">
                        <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Tasa Anual (%)</Text>
                        <TextInput
                            value={rate}
                            onChangeText={setRate}
                            keyboardType="numeric"
                            placeholder="Ej: 10"
                            placeholderTextColor="#475569"
                            className="bg-slate-800/50 text-white p-4 rounded-xl border border-slate-700 font-bold"
                        />
                    </View>
                    <View className="flex-1">
                        <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Años</Text>
                        <TextInput
                            value={years}
                            onChangeText={setYears}
                            keyboardType="numeric"
                            placeholder="Ej: 5"
                            placeholderTextColor="#475569"
                            className="bg-slate-800/50 text-white p-4 rounded-xl border border-slate-700 font-bold"
                        />
                    </View>
                </View>

                {result && (
                    <View className="mt-6 pt-6 border-t border-slate-800">
                        <View className="bg-indigo-600/10 p-4 rounded-2xl border border-indigo-500/20 mb-4">
                            <Text className="text-indigo-400 text-[10px] font-bold uppercase mb-1">Monto Final Proyectado</Text>
                            <Text className="text-white text-2xl font-black">${result.total.toLocaleString(undefined, { maximumFractionDigits: 0 })}</Text>
                        </View>

                        <View className="flex-row gap-4">
                            <View className="flex-1 bg-slate-800/50 p-4 rounded-2xl">
                                <Text className="text-slate-500 text-[10px] font-bold uppercase mb-1">Total Invertido</Text>
                                <Text className="text-white text-lg font-bold">${result.totalInvested.toLocaleString(undefined, { maximumFractionDigits: 0 })}</Text>
                            </View>
                            <View className="flex-1 bg-slate-800/50 p-4 rounded-2xl">
                                <Text className="text-slate-500 text-[10px] font-bold uppercase mb-1">Ganancias</Text>
                                <Text className="text-emerald-400 text-lg font-bold">${result.totalEarnings.toLocaleString(undefined, { maximumFractionDigits: 0 })}</Text>
                            </View>
                        </View>
                    </View>
                )}
            </View>
        </ScrollView>
    );
};
