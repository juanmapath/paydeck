import { ExternalLink, MessageCircle, Sparkles } from 'lucide-react-native';
import React from 'react';
import { Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';


export default function DescubreScreen() {
    const openTopi = () => {
        Linking.openURL('https://www.topi.cash');
    };

    return (
        <ScrollView
            className="flex-1 bg-slate-950"
            contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
        >
            {/* <View className="mb-8">
                <Text className="text-white text-3xl font-black mb-2">Descubre</Text>
                <Text className="text-slate-400 text-base">Explora herramientas para potenciar tu libertad financiera.</Text>
            </View> */}

            {/* Quote Card */}
            <View className="bg-blue-600/10 border border-blue-500/20 p-6 rounded-[40px] mb-6 items-center">
                <View className="bg-blue-600/20 p-3 rounded-full mb-6">
                    <Sparkles size={24} color="#60a5fa" />
                </View>
                <Text className="text-white text-xl font-bold text-center italic leading-8">
                    "El precio de cualquier cosa es la cantidad de vida que intercambias por ella."
                </Text>
                <Text className="text-blue-400 text-sm mt-4 font-bold uppercase tracking-widest">— Henry David Thoreau</Text>
            </View>



            {/* Topi Cash Promotional Card */}
            <TouchableOpacity
                onPress={openTopi}
                activeOpacity={0.9}
                className="bg-indigo-600 p-8 rounded-[40px] shadow-2xl shadow-indigo-500/40"
            >
                <View className="flex-row justify-between items-start mb-6">
                    <View>
                        <Text className="text-white text-[10px] font-black uppercase tracking-[4px] mb-2 opacity-80">Siguiente nivel</Text>
                        <Text className="text-white text-4xl font-black">Topi</Text>
                    </View>
                    <View className="bg-white/20 p-3 rounded-full">
                        <ExternalLink size={24} color="white" />
                    </View>
                </View>

                <Text className="text-indigo-100 text-lg font-medium leading-7 mb-8">
                    Lleva tus finanzas personales a otro nivel con lectura automatizada de transacciones, presupuestos, dashboard financiero y mucho más.
                </Text>

                <View className="space-y-4 mb-8">
                    {[
                        'Lectura automática de transacciones',
                        'Presupuestos ultra-detallados',
                        'Resúmenes y gráficos mensuales',
                        'Planeación y asesoría con IA'
                    ].map((feature, i) => (
                        <View key={i} className="flex-row items-center">
                            <View className="w-1.5 h-1.5 bg-indigo-300 rounded-full mr-3" />
                            <Text className="text-indigo-50 text-sm font-semibold">{feature}</Text>
                        </View>
                    ))}
                </View>

                <View className="bg-white py-4 rounded-2xl items-center">
                    <Text className="text-indigo-600 font-black text-base">Visitar www.topi.cash</Text>
                </View>
            </TouchableOpacity>

            {/* Contact Card */}
            <View className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl my-4 flex-row items-center">
                <View className="bg-emerald-500/10 p-3 rounded-2xl mr-4">
                    <MessageCircle size={24} color="#10b981" />
                </View>
                <View className="flex-1">
                    <Text className="text-white font-bold text-base mb-1">¡Ayúdanos a crecer!</Text>
                    <Text className="text-slate-400 text-sm">No dudes en escribirnos para agregar nuevas características que necesites.</Text>
                </View>
            </View>

            <View className="mt-6 items-center">
                <Text className="text-slate-600 text-xs font-bold uppercase tracking-widest">Hecho con ❤️ para tu libertad</Text>
            </View>
        </ScrollView>
    );
}
