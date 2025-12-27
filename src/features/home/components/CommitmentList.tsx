import { RecurrenceType, useStore } from '@/src/store/useStore';
import DateTimePicker from '@react-native-community/datetimepicker';
import clsx from 'clsx';
import { Bell, Calendar, CheckCircle, ChevronDown, ChevronLeft, ChevronRight, Copy, Plus, Trash2, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Clipboard, FlatList, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { ICON_MAP, ICONS } from '@/src/constants/Icons';

const RECURRENCE_LABELS: Record<string, string> = {
    'monthly': 'Mensual',
    'bimonthly': 'Cada 2 meses',
    'semestral': 'Semestral',
    'annual': 'Anual'
};

const RECURRENCES: { label: string; value: RecurrenceType }[] = [
    { label: 'Mensual', value: 'monthly' },
    { label: 'Cada 2 meses', value: 'bimonthly' },
    { label: 'Semestral', value: 'semestral' },
    { label: 'Anual', value: 'annual' },
];

import { NotificationService } from '@/src/services/NotificationService';

const REMINDER_OPTIONS = [
    { label: '1 día antes', value: 1 },
    { label: '2 días antes', value: 2 },
    { label: '3 días antes', value: 3 },
];

export const CommitmentList = () => {
    const activeUser = useStore((state) => state.users.find(u => u.id === state.activeUserId));
    const { removeFamily, removeInstance, addFamilyWithInstances, updateFamily, updateInstance, togglePaid } = useStore();

    if (!activeUser) return null;
    const { families, instances } = activeUser;

    // View State
    const [currentViewDate, setCurrentViewDate] = useState(new Date());

    // Modal State
    const [visible, setVisible] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingInstanceId, setEditingInstanceId] = useState<string | null>(null);
    const [editingFamilyId, setEditingFamilyId] = useState<string | null>(null);

    // Form State
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [nextPaymentDate, setNextPaymentDate] = useState(new Date());
    const [recurrence, setRecurrence] = useState<RecurrenceType>('monthly');
    const [selectedIcon, setSelectedIcon] = useState('Home');
    const [reminderDays, setReminderDays] = useState(1);
    const [notes, setNotes] = useState('');

    // UI Helpers
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showRecurrenceDropdown, setShowRecurrenceDropdown] = useState(false);
    const [showReminderDropdown, setShowReminderDropdown] = useState(false);



    // Filter Instances by Month and join with Families
    const filteredCommitments = instances.filter((i: any) => {
        const d = new Date(i.nextPaymentDate);
        return d.getMonth() === currentViewDate.getMonth() &&
            d.getFullYear() === currentViewDate.getFullYear();
    }).map((i: any) => {
        const family = families.find((f: any) => f.id === i.familyId);
        return {
            ...i,
            family: family || { title: 'Unknown', icon: 'Home', recurrence: 'monthly', reminderDays: 1, notes: '' }
        };
    }).sort((a: any, b: any) => {
        if (a.isPaid !== b.isPaid) {
            return a.isPaid ? 1 : -1;
        }
        return new Date(a.nextPaymentDate).getTime() - new Date(b.nextPaymentDate).getTime();
    });

    const changeMonth = (increment: number) => {
        const newDate = new Date(currentViewDate);
        newDate.setMonth(newDate.getMonth() + increment);
        setCurrentViewDate(newDate);
    };

    const handleOpenAdd = () => {
        setIsEditing(false);
        setEditingInstanceId(null);
        setEditingFamilyId(null);
        resetForm();
        setVisible(true);
    };

    const handleOpenEdit = (item: any) => {
        setIsEditing(true);
        setEditingInstanceId(item.id);
        setEditingFamilyId(item.familyId);

        setTitle(item.family.title);
        setAmount(item.amount.toString());
        setNextPaymentDate(new Date(item.nextPaymentDate));
        setRecurrence(item.family.recurrence);
        setSelectedIcon(item.family.icon);
        setReminderDays(item.family.reminderDays || 1);
        setNotes(item.family.notes || '');
        setVisible(true);
    };

    const handleSave = async () => {
        // Request permissions if enabled (only asks once if already granted)
        await NotificationService.requestPermissions();

        if (!title.trim() || !amount.trim()) {
            Alert.alert('Error', 'Por favor completa el nombre y el monto');
            return;
        }

        const amountNum = parseFloat(amount);
        if (isNaN(amountNum) || amountNum <= 0) {
            Alert.alert('Error', 'El monto debe ser un número válido mayor a 0');
            return;
        }

        if (isEditing && editingInstanceId && editingFamilyId) {
            // Update Family (Title, Icon, Recurrence, ReminderDays)
            updateFamily(editingFamilyId, {
                title: title.trim(),
                icon: selectedIcon,
                recurrence: recurrence,
                reminderDays: reminderDays,
                notes: notes.trim()
            });

            // Get current instance to check for old notification
            const existingInstance = instances.find((i: any) => i.id === editingInstanceId);
            if (existingInstance?.notificationId) {
                await NotificationService.cancelNotification(existingInstance.notificationId);
            }

            // Update Instance (Amount, Date)
            const newIsoDate = nextPaymentDate.toISOString();
            const notificationId = await NotificationService.scheduleInstanceNotification(
                { id: editingInstanceId, nextPaymentDate: newIsoDate, amount: amountNum },
                title.trim(),
                reminderDays
            );

            updateInstance(editingInstanceId, {
                amount: amountNum,
                nextPaymentDate: newIsoDate,
                notificationId: notificationId || undefined
            });

            // Note: In a real app, if recurrence/reminderDays changes,
            // we should probably reschedule ALL future instances too.
            // For now, focusing on the current one and new family creation.

        } else {
            // Create New Family
            const familyId = Date.now().toString();
            const newFamily: any = {
                id: familyId,
                title: title.trim(),
                icon: selectedIcon,
                recurrence: recurrence,
                reminderDays: reminderDays,
                notes: notes.trim()
            };

            // Generate Instances
            const newInstances: any[] = [];
            const baseDate = new Date(nextPaymentDate);
            const targetDay = baseDate.getDate(); // The day user selected (e.g. 31)

            let count = 0;
            let incrementMonth = 0;

            switch (recurrence) {
                case 'monthly': count = 12; incrementMonth = 1; break;
                case 'bimonthly': count = 6; incrementMonth = 2; break;
                case 'semestral': count = 2; incrementMonth = 6; break;
                case 'annual': count = 2; incrementMonth = 12; break;
            }

            for (let i = 0; i < count; i++) {
                // Calculate target month
                const iDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + (i * incrementMonth), 1);

                // Get last day of that specific month
                // Setting day to 0 of the NEXT month gives the last day of current month
                const lastDayOfMonth = new Date(iDate.getFullYear(), iDate.getMonth() + 1, 0).getDate();

                // Use target day or last day of month, whichever is smaller
                const actualDay = Math.min(targetDay, lastDayOfMonth);
                iDate.setDate(actualDay);

                const instanceId = `${familyId}-${i}`;
                const iIsoDate = iDate.toISOString();

                // Schedule notification
                const notificationId = await NotificationService.scheduleInstanceNotification(
                    { id: instanceId, nextPaymentDate: iIsoDate, amount: amountNum },
                    title.trim(),
                    reminderDays
                );

                newInstances.push({
                    id: instanceId,
                    familyId: familyId,
                    amount: amountNum,
                    nextPaymentDate: iIsoDate,
                    isPaid: false,
                    notificationId: notificationId || undefined
                });
            }

            addFamilyWithInstances(newFamily, newInstances);
        }

        setVisible(false);
    };

    const handleDelete = () => {
        if (!editingInstanceId || !editingFamilyId) return;

        Alert.alert(
            "Eliminar Pago",
            "¿Qué deseas eliminar?",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Solo este mes",
                    style: "destructive",
                    onPress: async () => {
                        const instance = instances.find((i: any) => i.id === editingInstanceId);
                        if (instance?.notificationId) {
                            await NotificationService.cancelNotification(instance.notificationId);
                        }
                        removeInstance(editingInstanceId);
                        setVisible(false);
                    }
                },
                {
                    text: "Toda la serie",
                    style: "destructive",
                    onPress: async () => {
                        const familyInstances = instances.filter((i: any) => i.familyId === editingFamilyId);
                        await NotificationService.cancelAllForFamily(familyInstances);
                        removeFamily(editingFamilyId);
                        setVisible(false);
                    }
                }
            ]
        );
    };

    const resetForm = () => {
        setTitle('');
        setAmount('');
        setNextPaymentDate(new Date());
        setRecurrence('monthly');
        setSelectedIcon('Home');
        setReminderDays(1);
        setNotes('');
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const toggleRecurrenceDropdown = () => setShowRecurrenceDropdown(!showRecurrenceDropdown);

    const onDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setNextPaymentDate(selectedDate);
        }
    };

    const renderItem = ({ item }: { item: any }) => {
        const date = new Date(item.nextPaymentDate);
        const day = date.getDate();
        const month = date.toLocaleDateString('es-CO', { month: 'short' });

        return (
            <TouchableOpacity
                onPress={() => handleOpenEdit(item)}
                className="flex-row items-center justify-between bg-slate-800 p-4 rounded-3xl mb-3 shadow-sm"
            >
                <View className="flex-row items-center flex-1">
                    <View className={clsx("mr-4 w-12 h-12 rounded-full items-center justify-center", item.isPaid ? "bg-green-100/10" : "bg-blue-500/10")}>
                        <Text style={{ fontSize: 24 }}>{ICON_MAP[item.family.icon] || '🏠'}</Text>
                    </View>
                    <View className="flex-1">
                        <Text className={clsx("font-bold text-base", item.isPaid ? "text-gray-400 line-through" : "text-slate-200")}>
                            {item.family.title}
                        </Text>
                        <Text className="text-gray-400 text-xs mt-0.5 capitalize">
                            {day} {month} • {RECURRENCE_LABELS[item.family.recurrence]}
                        </Text>
                    </View>
                </View>

                <View className="flex-row items-center">
                    <Text className={clsx("font-bold text-lg mr-4", item.isPaid ? "text-gray-400" : "text-slate-200")}>
                        ${item.amount.toLocaleString('es-CO')}
                    </Text>
                    <TouchableOpacity
                        onPress={() => togglePaid(item.id)}
                        className={clsx("p-2 rounded-full", item.isPaid ? "bg-green-100" : "bg-gray-100")}
                    >
                        <CheckCircle size={20} color={item.isPaid ? "#16a34a" : "#9ca3af"} />
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };

    const formatListHeader = () => {
        const monthName = currentViewDate.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
        return monthName.charAt(0).toUpperCase() + monthName.slice(1);
    };

    return (
        <View className="flex-1">
            <View className="flex-row items-center justify-between mt-4 mb-4">
                <View className="flex-row items-center">
                    <Text className="text-blue-600 text-xl font-bold mr-3">Pagos - {formatListHeader()}</Text>
                </View>
                <TouchableOpacity
                    onPress={handleOpenAdd}
                    className="bg-blue-600 h-10 w-10 rounded-full items-center justify-center shadow-md active:bg-blue-700"
                >
                    <Plus size={24} color="white" strokeWidth={3} />
                </TouchableOpacity>
            </View>

            <View className="flex-1">
                <FlatList
                    data={filteredCommitments}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    scrollEnabled={true}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    ListEmptyComponent={
                        <View className="items-center justify-center py-10 opacity-50 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                            <Text className="text-white text-base">No hay pagos registrados este mes. +</Text>
                        </View>
                    }
                    ListFooterComponent={
                        <View className="flex-row justify-between items-center mt-4">
                            <TouchableOpacity
                                onPress={() => changeMonth(-1)}
                                className="flex-row items-center p-2 bg-blue-600 rounded-xl shadow-sm"
                            >
                                <ChevronLeft size={20} color="white" />
                                <Text className="text-white font-bold">Anterior</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => changeMonth(1)}
                                className="flex-row items-center p-2 bg-blue-600 rounded-xl shadow-sm"
                            >
                                <Text className="text-white font-bold ">Siguiente Mes</Text>
                                <ChevronRight size={20} color="white" />
                            </TouchableOpacity>
                        </View>
                    }
                />
            </View>

            {/* ADD/EDIT MODAL */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={visible}
                onRequestClose={() => setVisible(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    className="flex-1 justify-end bg-black/50"
                >
                    <View className="bg-white rounded-t-3xl h-[85%] p-6">
                        <View className="flex-row justify-between items-center mb-6">
                            <Text className="text-2xl font-bold text-gray-900">
                                {isEditing ? 'Editar Pago' : 'Nuevo Pago'}
                            </Text>
                            <TouchableOpacity onPress={() => setVisible(false)} className="p-2 bg-gray-100 rounded-full">
                                <X size={24} color="#374151" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 200, flexGrow: 1 }}>
                            <View className="flex-row mb-5 gap-3">
                                {/* Title */}
                                <View className="flex-[1]">
                                    <Text className="text-gray-600 font-medium mb-2">Nombre</Text>
                                    <TextInput
                                        placeholder="Ej. Renta."
                                        placeholderTextColor="#9ca3af"
                                        value={title}
                                        onChangeText={setTitle}
                                        className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-lg"
                                    />
                                </View>

                                {/* Amount */}
                                <View className="flex-1">
                                    <Text className="text-gray-600 font-medium mb-2">Monto ($)</Text>
                                    <TextInput
                                        placeholder="0.00"
                                        placeholderTextColor="#9ca3af"
                                        value={amount}
                                        onChangeText={setAmount}
                                        keyboardType="numeric"
                                        className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-lg"
                                    />
                                </View>
                            </View>

                            {/* Date & Recurrence Row */}
                            <View className="flex-row mb-6 justify-between space-x-3 gap-3">
                                {/* Date Picker Trigger */}
                                <View className="flex-1">
                                    <Text className="text-gray-600 font-medium mb-2">Próximo Pago</Text>
                                    <TouchableOpacity
                                        onPress={() => setShowDatePicker(true)}
                                        className="flex-row items-center bg-gray-50 p-4 rounded-xl border border-gray-200"
                                    >
                                        <Calendar size={20} color="#4b5563" className="mr-2" />
                                        <Text className="text-gray-900 font-medium">{formatDate(nextPaymentDate)}</Text>
                                    </TouchableOpacity>
                                    {showDatePicker && (
                                        <DateTimePicker
                                            value={nextPaymentDate}
                                            mode="date"
                                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                            onChange={onDateChange}
                                        />
                                    )}
                                </View>

                                {/* Custom Dropdown Trigger */}
                                <View className="flex-1 z-50">
                                    <Text className="text-gray-600 font-medium mb-2">Recurrencia</Text>
                                    <TouchableOpacity
                                        onPress={toggleRecurrenceDropdown}
                                        className="flex-row items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-200"
                                    >
                                        <Text className="text-gray-900 font-medium truncate" numberOfLines={1}>
                                            {RECURRENCES.find(r => r.value === recurrence)?.label}
                                        </Text>
                                        <ChevronDown size={20} color="#4b5563" />
                                    </TouchableOpacity>

                                    {/* Dropdown Popover */}
                                    {showRecurrenceDropdown && (
                                        <View className="absolute top-[80px] left-0 right-0 bg-white rounded-xl shadow-xl border border-gray-100 z-50 elevation-5">
                                            {RECURRENCES.map((r, index) => (
                                                <TouchableOpacity
                                                    key={r.value}
                                                    onPress={() => {
                                                        setRecurrence(r.value);
                                                        setShowRecurrenceDropdown(false);
                                                    }}
                                                    className={clsx(
                                                        "p-3 active:bg-blue-50",
                                                        index !== RECURRENCES.length - 1 && "border-b border-gray-100"
                                                    )}
                                                >
                                                    <Text className={clsx(
                                                        "text-base",
                                                        recurrence === r.value ? "text-blue-600 font-bold" : "text-gray-700"
                                                    )}>
                                                        {r.label}
                                                    </Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    )}
                                </View>
                            </View>

                            {/* Notification Reminder Selection */}
                            <View className="mb-6 z-40">
                                <Text className="text-gray-600 font-medium mb-2">Notificación</Text>
                                <TouchableOpacity
                                    onPress={() => setShowReminderDropdown(!showReminderDropdown)}
                                    className="flex-row items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-200"
                                >
                                    <View className="flex-row items-center">
                                        <Bell size={20} color="#4b5563" className="mr-2" />
                                        <Text className="text-gray-900 font-medium">
                                            {REMINDER_OPTIONS.find(o => o.value === reminderDays)?.label}
                                        </Text>
                                    </View>
                                    <ChevronDown size={20} color="#4b5563" />
                                </TouchableOpacity>

                                {showReminderDropdown && (
                                    <View className="absolute top-[80px] left-0 right-0 bg-white rounded-xl shadow-xl border border-gray-100 z-50 elevation-5">
                                        {REMINDER_OPTIONS.map((option, index) => (
                                            <TouchableOpacity
                                                key={option.value}
                                                onPress={() => {
                                                    setReminderDays(option.value);
                                                    setShowReminderDropdown(false);
                                                }}
                                                className={clsx(
                                                    "p-3 active:bg-blue-50",
                                                    index !== REMINDER_OPTIONS.length - 1 && "border-b border-gray-100"
                                                )}
                                            >
                                                <Text className={clsx(
                                                    "text-base",
                                                    reminderDays === option.value ? "text-blue-600 font-bold" : "text-gray-700"
                                                )}>
                                                    {option.label}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}
                            </View>

                            {/* Notes */}
                            <View className="mb-6 z-30">
                                <View className="flex-row justify-between items-center mb-2">
                                    <Text className="text-gray-600 font-medium">Notas</Text>
                                    {isEditing && notes.trim().length > 0 && (
                                        <TouchableOpacity
                                            onPress={() => {
                                                Clipboard.setString(notes);
                                                Alert.alert('Copiado', 'La nota ha sido copiada al portapapeles');
                                            }}
                                            className="flex-row items-center bg-blue-50 px-3 py-1 rounded-full"
                                        >
                                            <Copy size={14} color="#2563eb" className="mr-1" />
                                            <Text className="text-blue-600 text-xs font-bold">Copiar</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                                <TextInput
                                    placeholder="Agregar detalles adicionales..."
                                    placeholderTextColor="#9ca3af"
                                    value={notes}
                                    onChangeText={setNotes}
                                    multiline
                                    numberOfLines={3}
                                    className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-base h-24 textAlignVertical-top"
                                    textAlignVertical="top"
                                />
                            </View>


                            {/* Icon Selection */}
                            <View className="mb-8 z-10">
                                <Text className="text-gray-600 font-medium mb-3">Icono</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
                                    {ICONS.map((item) => {
                                        const isSelected = selectedIcon === item.name;
                                        return (
                                            <TouchableOpacity
                                                key={item.name}
                                                onPress={() => setSelectedIcon(item.name)}
                                                className={clsx(
                                                    "items-center justify-center mr-2 p-1 rounded-2xl border-2 w-16 h-16",
                                                    isSelected ? "bg-blue-50 border-blue-600" : "bg-gray-50 border-transparent"
                                                )}
                                            >
                                                <Text style={{ fontSize: 26 }}>{item.icon}</Text>
                                                <Text className={clsx(
                                                    "text-[9px] mt-1",
                                                    isSelected ? "text-blue-600" : "text-gray-500"
                                                )}>
                                                    {item.label}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </ScrollView>
                            </View>

                            {/* Action Buttons */}
                            <TouchableOpacity
                                onPress={handleSave}
                                className="bg-blue-600 p-4 rounded-xl items-center mb-4 shadow-md z-10"
                            >
                                <Text className="text-white font-bold text-lg">
                                    {isEditing ? 'Guardar Cambios' : 'Guardar Pago'}
                                </Text>
                            </TouchableOpacity>

                            {isEditing && (
                                <TouchableOpacity
                                    onPress={handleDelete}
                                    className="bg-red-50 p-4 rounded-xl items-center mb-4 border border-red-100"
                                >
                                    <View className="flex-row items-center">
                                        <Trash2 size={20} color="#ef4444" className="mr-2" />
                                        <Text className="text-red-500 font-bold text-lg">Eliminar Pago</Text>
                                    </View>
                                </TouchableOpacity>
                            )}

                        </ScrollView>
                    </View>
                </KeyboardAvoidingView >
            </Modal >
        </View >
    );
};
