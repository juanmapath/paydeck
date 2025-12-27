import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';

export const PriceUnitCalc = () => {
    const [pA, setPA] = useState('');
    const [qA, setQA] = useState('');
    const [pB, setPB] = useState('');
    const [qB, setQB] = useState('');

    const calculate = () => {
        const priceA = parseFloat(pA);
        const qtyA = parseFloat(qA);
        const priceB = parseFloat(pB);
        const qtyB = parseFloat(qB);

        if (isNaN(priceA) || isNaN(qtyA) || qtyA === 0 || isNaN(priceB) || isNaN(qtyB) || qtyB === 0) return null;

        const unitA = priceA / qtyA;
        const unitB = priceB / qtyB;
        const diff = Math.abs(unitA - unitB);
        const percent = (diff / Math.min(unitA, unitB)) * 100;

        return { unitA, unitB, winner: unitA < unitB ? 'A' : 'B', percent };
    };

    const result = calculate();

    return (
        <ScrollView className="flex-1 px-4 py-6" showsVerticalScrollIndicator={false}>
            <View className="space-y-6">
                <View className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800">
                    <Text className="text-blue-400 text-xs font-bold uppercase mb-4">Producto A</Text>
                    <View className="flex-row gap-4">
                        <View className="flex-1">
                            <Text className="text-slate-500 text-[10px] font-bold uppercase mb-2">Precio</Text>
                            <TextInput
                                value={pA}
                                onChangeText={setPA}
                                keyboardType="numeric"
                                placeholder="$"
                                placeholderTextColor="#475569"
                                className="bg-slate-800/50 text-white p-4 rounded-xl border border-slate-700 font-bold"
                            />
                        </View>
                        <View className="flex-1">
                            <Text className="text-slate-500 text-[10px] font-bold uppercase mb-2">Cantidad</Text>
                            <TextInput
                                value={qA}
                                onChangeText={setQA}
                                keyboardType="numeric"
                                placeholder="Cant"
                                placeholderTextColor="#475569"
                                className="bg-slate-800/50 text-white p-4 rounded-xl border border-slate-700 font-bold"
                            />
                        </View>
                    </View>
                </View>

                <View className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800">
                    <Text className="text-indigo-400 text-xs font-bold uppercase mb-4">Producto B</Text>
                    <View className="flex-row gap-4">
                        <View className="flex-1">
                            <Text className="text-slate-500 text-[10px] font-bold uppercase mb-2">Precio</Text>
                            <TextInput
                                value={pB}
                                onChangeText={setPB}
                                keyboardType="numeric"
                                placeholder="$"
                                placeholderTextColor="#475569"
                                className="bg-slate-800/50 text-white p-4 rounded-xl border border-slate-700 font-bold"
                            />
                        </View>
                        <View className="flex-1">
                            <Text className="text-slate-500 text-[10px] font-bold uppercase mb-2">Cantidad</Text>
                            <TextInput
                                value={qB}
                                onChangeText={setQB}
                                keyboardType="numeric"
                                placeholder="Cant"
                                placeholderTextColor="#475569"
                                className="bg-slate-800/50 text-white p-4 rounded-xl border border-slate-700 font-bold"
                            />
                        </View>
                    </View>
                </View>

                {result && (
                    <View className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800">
                        <View className="items-center mb-6">
                            <View className="bg-emerald-500/10 px-4 py-2 rounded-full border border-emerald-500/20">
                                <Text className="text-emerald-400 font-bold uppercase text-[10px]">Producto {result.winner} es mejor</Text>
                            </View>
                        </View>

                        <View className="flex-row gap-4">
                            <View className="flex-1 items-center">
                                <Text className="text-slate-500 text-[10px] font-bold uppercase mb-1">Unidad A</Text>
                                <Text className={`text-lg font-bold ${result.winner === 'A' ? 'text-emerald-400' : 'text-white'}`}>
                                    ${result.unitA.toFixed(2)}
                                </Text>
                            </View>
                            <View className="flex-1 items-center">
                                <Text className="text-slate-500 text-[10px] font-bold uppercase mb-1">Unidad B</Text>
                                <Text className={`text-lg font-bold ${result.winner === 'B' ? 'text-emerald-400' : 'text-white'}`}>
                                    ${result.unitB.toFixed(2)}
                                </Text>
                            </View>
                        </View>

                        <Text className="text-slate-400 text-center text-xs mt-6 italic">
                            Ahorras un {result.percent.toFixed(1)}% comprando el Producto {result.winner}
                        </Text>
                    </View>
                )}
            </View>
        </ScrollView>
    );
};
