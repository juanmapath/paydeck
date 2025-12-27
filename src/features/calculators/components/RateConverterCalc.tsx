import { RefreshCw } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

export const RateConverterCalc = () => {
    const [rate, setRate] = useState('');
    const [mode, setMode] = useState<'EAtoMV' | 'MVtoEA'>('EAtoMV');

    const calculate = () => {
        const val = parseFloat(rate) / 100;
        if (isNaN(val)) return null;

        if (mode === 'EAtoMV') {
            // MV = (1 + EA)^(1/12) - 1
            const mv = (Math.pow(1 + val, 1 / 12) - 1) * 100;
            return { result: mv, label: 'Mes Vencido (MV)' };
        } else {
            // EA = (1 + MV)^12 - 1
            const ea = (Math.pow(1 + val, 12) - 1) * 100;
            return { result: ea, label: 'Efectiva Anual (EA)' };
        }
    };

    const res = calculate();

    return (
        <ScrollView className="flex-1 px-4 py-6" showsVerticalScrollIndicator={false}>
            <View className="bg-slate-900/50 p-6 rounded-3xl border border-slate-800">
                <View className="flex-row items-center justify-between mb-8">
                    <Text className="text-slate-400 text-xs font-bold uppercase tracking-widest">
                        {mode === 'EAtoMV' ? 'EA → MV' : 'MV → EA'}
                    </Text>
                    <TouchableOpacity
                        onPress={() => setMode(mode === 'EAtoMV' ? 'MVtoEA' : 'EAtoMV')}
                        className="bg-slate-800 p-2 rounded-xl border border-slate-700"
                    >
                        <RefreshCw size={16} color="#3b82f6" />
                    </TouchableOpacity>
                </View>

                <View className="mb-8">
                    <Text className="text-slate-500 text-[10px] font-bold uppercase mb-2">
                        {mode === 'EAtoMV' ? 'Efectiva Anual (%)' : 'Mes Vencido (%)'}
                    </Text>
                    <TextInput
                        value={rate}
                        onChangeText={setRate}
                        keyboardType="numeric"
                        placeholder="0.00 %"
                        placeholderTextColor="#475569"
                        className="bg-slate-800/50 text-white text-3xl p-6 rounded-2xl border border-slate-700 font-black text-center"
                    />
                </View>

                {res && (
                    <View className="bg-blue-600/10 p-6 rounded-2xl border border-blue-500/30 items-center">
                        <Text className="text-blue-400 text-[10px] font-bold uppercase mb-2">{res.label}</Text>
                        <Text className="text-white text-4xl font-black">{res.result.toFixed(4)}%</Text>
                    </View>
                )}

                <View className="mt-8 bg-slate-800/30 p-4 rounded-xl">
                    <Text className="text-slate-500 text-[11px] text-center leading-5 uppercase font-medium">
                        {mode === 'EAtoMV'
                            ? 'Calcula cuánto pagas realmente cada mes basándote en la tasa anual.'
                            : 'Convierte tu tasa mensual a la tasa anual estándar para comparar créditos.'}
                    </Text>
                </View>
            </View>
        </ScrollView>
    );
};
