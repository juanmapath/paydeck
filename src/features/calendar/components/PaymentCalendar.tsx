import { ICON_MAP } from '@/src/constants/Icons';
import { useStore } from '@/src/store/useStore';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

export const PaymentCalendar = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const activeUser = useStore((state) => state.users.find(u => u.id === state.activeUserId));

    if (!activeUser) return null;
    const { instances, families } = activeUser;

    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

    const prevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const renderHeader = () => {
        const monthName = currentDate.toLocaleString('es-CO', { month: 'long', year: 'numeric' });
        return (
            <View className="flex-row items-center justify-between mb-6">
                <Text className="text-white text-lg font-bold capitalize">{monthName}</Text>
                <View className="flex-row">
                    <TouchableOpacity onPress={prevMonth} className="p-2 bg-slate-800 rounded-full mr-2">
                        <ChevronLeft size={20} color="white" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={nextMonth} className="p-2 bg-slate-800 rounded-full">
                        <ChevronRight size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    const renderDaysOfWeek = () => {
        const days = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'];
        return (
            <View className="flex-row mb-2">
                {days.map(day => (
                    <Text key={day} className="flex-1 text-center text-slate-500 text-[10px] font-bold uppercase">
                        {day}
                    </Text>
                ))}
            </View>
        );
    };

    const renderCalendarGrid = () => {
        const weeks = [];
        let days = [];

        // Padding for the first week
        for (let i = 0; i < firstDayOfMonth; i++) {
            days.push(<View key={`pad-${i}`} className="flex-1 h-16" />);
        }

        for (let d = 1; d <= daysInMonth; d++) {
            const dateStr = new Date(currentDate.getFullYear(), currentDate.getMonth(), d).toISOString().split('T')[0];
            const dayInstances = instances.filter(i => i.nextPaymentDate.startsWith(dateStr));
            const isToday = new Date().toISOString().split('T')[0] === dateStr;

            days.push(
                <View key={d} className={`flex-1 h-16 border-[0.5px] border-slate-800 p-1 ${isToday ? 'bg-blue-900/10' : ''}`}>
                    <Text className={`text-[10px] font-bold ${isToday ? 'text-blue-400' : 'text-slate-500'}`}>{d}</Text>
                    <View className="flex-row flex-wrap mt-auto">
                        {dayInstances.map((inst, idx) => {
                            const family = families.find(f => f.id === inst.familyId);
                            const iconEmoji = ICON_MAP[family?.icon || 'Home'] || '🏠';
                            const color = inst.isPaid ? '#16a34a' : (new Date(inst.nextPaymentDate) < new Date() ? '#ef4444' : '#2563eb');

                            return (
                                <View key={idx} className="m-0.5 p-0.5 rounded-sm" style={{ backgroundColor: color + '15' }}>
                                    <Text style={{ fontSize: 9 }}>{iconEmoji}</Text>
                                </View>
                            );
                        })}
                    </View>
                </View>
            );

            if ((days.length) % 7 === 0) {
                weeks.push(<View key={`week-${weeks.length}`} className="flex-row">{days}</View>);
                days = [];
            }
        }

        // Padding for the last week
        if (days.length > 0) {
            while (days.length < 7) {
                days.push(<View key={`pad-end-${days.length}`} className="flex-1 h-16" />);
            }
            weeks.push(<View key={`week-${weeks.length}`} className="flex-row">{days}</View>);
        }

        return weeks;
    };

    return (
        <View className="bg-slate-900/50 p-4 rounded-3xl border border-slate-800">
            {renderHeader()}
            {renderDaysOfWeek()}
            <View className="rounded-xl overflow-hidden border border-slate-800">
                {renderCalendarGrid()}
            </View>
        </View>
    );
};
