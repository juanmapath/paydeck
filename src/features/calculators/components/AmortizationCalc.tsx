import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';

export const AmortizationCalc = () => {
    const [amount, setAmount] = useState('');
    const [rateEA, setRateEA] = useState('');
    const [term, setTerm] = useState('');

    const calculate = () => {
        const p = parseFloat(amount);
        const ea = parseFloat(rateEA) / 100;
        const n = parseFloat(term);

        if (isNaN(p) || isNaN(ea) || isNaN(n) || n === 0) return null;

        // Convert EA to Monthly Vested (MV)
        // i_m = (1 + EA)^(1/12) - 1
        const im = Math.pow(1 + ea, 1 / 12) - 1;

        // Monthly Quota = [P * im * (1 + im)^n] / [(1 + im)^n - 1]
        const quota = (p * im * Math.pow(1 + im, n)) / (Math.pow(1 + im, n) - 1);
        const totalPaid = quota * n;
        const totalInterest = totalPaid - p;

        return { quota, totalInterest, totalPaid };
    };

    const result = calculate();

    return (
        <ScrollView className="flex-1 px-4 py-6" showsVerticalScrollIndicator={false}>
            <View className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 space-y-4">
                <View>
                    <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Monto del Crédito</Text>
                    <TextInput
                        value={amount}
                        onChangeText={setAmount}
                        keyboardType="numeric"
                        placeholder="$ 0.00"
                        placeholderTextColor="#475569"
                        className="bg-slate-800/50 text-white p-4 rounded-xl border border-slate-700 font-bold"
                    />
                </View>

                <View>
                    <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Tasa Efectiva Anual (%)</Text>
                    <TextInput
                        value={rateEA}
                        onChangeText={setRateEA}
                        keyboardType="numeric"
                        placeholder="Ej: 25.5"
                        placeholderTextColor="#475569"
                        className="bg-slate-800/50 text-white p-4 rounded-xl border border-slate-700 font-bold"
                    />
                </View>

                <View>
                    <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Plazo (Meses)</Text>
                    <TextInput
                        value={term}
                        onChangeText={setTerm}
                        keyboardType="numeric"
                        placeholder="Ej: 12"
                        placeholderTextColor="#475569"
                        className="bg-slate-800/50 text-white p-4 rounded-xl border border-slate-700 font-bold"
                    />
                </View>

                {result && (
                    <View className="mt-6 pt-6 border-t border-slate-800">
                        <View className="bg-blue-600/10 p-4 rounded-2xl border border-blue-500/20 mb-4">
                            <Text className="text-blue-400 text-[10px] font-bold uppercase mb-1">Cuota Mensual</Text>
                            <Text className="text-white text-2xl font-black">${result.quota.toLocaleString(undefined, { maximumFractionDigits: 0 })}</Text>
                        </View>

                        <View className="flex-row gap-4">
                            <View className="flex-1 bg-slate-800/50 p-4 rounded-2xl">
                                <Text className="text-slate-500 text-[10px] font-bold uppercase mb-1">Total Intereses</Text>
                                <Text className="text-white text-lg font-bold">${result.totalInterest.toLocaleString(undefined, { maximumFractionDigits: 0 })}</Text>
                            </View>
                            <View className="flex-1 bg-slate-800/50 p-4 rounded-2xl">
                                <Text className="text-slate-500 text-[10px] font-bold uppercase mb-1">Total a Pagar</Text>
                                <Text className="text-white text-lg font-bold">${result.totalPaid.toLocaleString(undefined, { maximumFractionDigits: 0 })}</Text>
                            </View>
                        </View>
                    </View>
                )}
            </View>
        </ScrollView>
    );
};
