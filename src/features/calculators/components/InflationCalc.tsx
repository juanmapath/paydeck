import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';

export const InflationCalc = () => {
    const [amount, setAmount] = useState('');
    const [years, setYears] = useState('');
    const [rate, setRate] = useState('5'); // Default inflation rate

    const calculate = () => {
        const p = parseFloat(amount);
        const y = parseFloat(years);
        const r = parseFloat(rate) / 100;

        if (isNaN(p) || isNaN(y) || isNaN(r)) return null;

        // Future Value (Nominal) = P * (1 + r)^y
        const futurePrice = p * Math.pow(1 + r, y);
        // Real Value = P / (1 + r)^y
        const purchasingPower = p / Math.pow(1 + r, y);
        const lossPercent = (1 - (purchasingPower / p)) * 100;

        return { futurePrice, purchasingPower, lossPercent };
    };

    const res = calculate();

    return (
        <ScrollView className="flex-1 px-4 py-6" showsVerticalScrollIndicator={false}>
            <View className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800 space-y-4">
                <View>
                    <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Monto Actual</Text>
                    <TextInput
                        value={amount}
                        onChangeText={setAmount}
                        keyboardType="numeric"
                        placeholder="$ 0.00"
                        placeholderTextColor="#475569"
                        className="bg-slate-800/50 text-white p-4 rounded-xl border border-slate-700 font-bold"
                    />
                </View>

                <View className="flex-row gap-4">
                    <View className="flex-1">
                        <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Años</Text>
                        <TextInput
                            value={years}
                            onChangeText={setYears}
                            keyboardType="numeric"
                            placeholder="Ej: 10"
                            placeholderTextColor="#475569"
                            className="bg-slate-800/50 text-white p-4 rounded-xl border border-slate-700 font-bold"
                        />
                    </View>
                    <View className="flex-1">
                        <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Inflación Anual (%)</Text>
                        <TextInput
                            value={rate}
                            onChangeText={setRate}
                            keyboardType="numeric"
                            placeholder="Ej: 5"
                            placeholderTextColor="#475569"
                            className="bg-slate-800/50 text-white p-4 rounded-xl border border-slate-700 font-bold"
                        />
                    </View>
                </View>

                {res && (
                    <View className="mt-6 pt-6 border-t border-slate-800">
                        <View className="bg-orange-600/10 p-4 rounded-2xl border border-orange-500/20 mb-4">
                            <Text className="text-orange-400 text-[10px] font-bold uppercase mb-1">Poder Adquisitivo en {years} años</Text>
                            <Text className="text-white text-2xl font-black">${res.purchasingPower.toLocaleString(undefined, { maximumFractionDigits: 0 })}</Text>
                            <Text className="text-orange-300 text-[10px] mt-1 italic">Has perdido un {res.lossPercent.toFixed(1)}% de poder de compra</Text>
                        </View>

                        <View className="bg-slate-800/50 p-4 rounded-2xl">
                            <Text className="text-slate-500 text-[10px] font-bold uppercase mb-1">Costo nominal de este producto en {years} años</Text>
                            <Text className="text-white text-lg font-bold">${res.futurePrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}</Text>
                        </View>
                    </View>
                )}
            </View>
        </ScrollView>
    );
};
