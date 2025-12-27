import { AmortizationCalc } from '@/src/features/calculators/components/AmortizationCalc';
import { CompoundInterestCalc } from '@/src/features/calculators/components/CompoundInterestCalc';
import { InflationCalc } from '@/src/features/calculators/components/InflationCalc';
import { PriceUnitCalc } from '@/src/features/calculators/components/PriceUnitCalc';
import { RateConverterCalc } from '@/src/features/calculators/components/RateConverterCalc';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type CalculatorType = 'amortization' | 'compound' | 'price-unit' | 'rate-converter' | 'inflation';

const CALCULATORS = [
    { id: 'amortization' as CalculatorType, label: 'Crédito', icon: '🏦' },
    { id: 'compound' as CalculatorType, label: 'Interés', icon: '📈' },
    { id: 'price-unit' as CalculatorType, label: 'Precio/Un', icon: '⚖️' },
    { id: 'rate-converter' as CalculatorType, label: 'Tasas', icon: '📊' },
    { id: 'inflation' as CalculatorType, label: 'Inflación', icon: '💸' },
];

export default function CalculadoraScreen() {
    const [activeCalc, setActiveCalc] = useState<CalculatorType>('amortization');

    const renderCalculator = () => {
        switch (activeCalc) {
            case 'amortization': return <AmortizationCalc />;
            case 'compound': return <CompoundInterestCalc />;
            case 'price-unit': return <PriceUnitCalc />;
            case 'rate-converter': return <RateConverterCalc />;
            case 'inflation': return <InflationCalc />;
            default: return <AmortizationCalc />;
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.selectorContainer}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.selectorScroll}
                >
                    {CALCULATORS.map((calc) => (
                        <TouchableOpacity
                            key={calc.id}
                            onPress={() => setActiveCalc(calc.id)}
                            style={[
                                styles.chip,
                                activeCalc === calc.id && styles.activeChip
                            ]}
                        >
                            <Text style={styles.chipIcon}>{calc.icon}</Text>
                            <Text style={[
                                styles.chipLabel,
                                activeCalc === calc.id && styles.activeChipLabel
                            ]}>
                                {calc.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <View style={styles.calculatorWrapper}>
                {renderCalculator()}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#020617',
    },
    selectorContainer: {
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#1e293b',
    },
    selectorScroll: {
        paddingHorizontal: 20,
        gap: 12,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 14,
        backgroundColor: '#1e293b',
        borderWidth: 1,
        borderColor: '#334155',
    },
    activeChip: {
        backgroundColor: '#2563eb30',
        borderColor: '#2563eb',
    },
    chipIcon: {
        fontSize: 14,
        marginRight: 8,
    },
    chipLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#64748b',
    },
    activeChipLabel: {
        color: '#60a5fa',
    },
    calculatorWrapper: {
        flex: 1,
    }
});
