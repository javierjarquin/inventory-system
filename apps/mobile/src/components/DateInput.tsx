import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

interface DateInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minDate?: string;
}

export const DateInput: React.FC<DateInputProps> = ({
  label,
  value,
  onChange,
  placeholder = 'YYYY-MM-DD',
  minDate,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const formatDateInput = (text: string): string => {
    const cleaned = text.replace(/[^0-9]/g, '');

    if (cleaned.length <= 4) {
      return cleaned;
    } else if (cleaned.length <= 6) {
      return `${cleaned.slice(0, 4)}-${cleaned.slice(4)}`;
    } else {
      return `${cleaned.slice(0, 4)}-${cleaned.slice(4, 6)}-${cleaned.slice(6, 8)}`;
    }
  };

  const handleChange = (text: string) => {
    const formatted = formatDateInput(text);
    onChange(formatted);
  };

  const setToday = () => {
    const today = new Date();
    const formatted = today.toISOString().slice(0, 10);
    onChange(formatted);
  };

  const setTomorrow = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const formatted = tomorrow.toISOString().slice(0, 10);
    onChange(formatted);
  };

  const isValidDate = (dateString: string): boolean => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return false;
    }
    const date = new Date(dateString);
    return !Number.isNaN(date.getTime());
  };

  const hasError = value.length > 0 && !isValidDate(value);
  const hasMinDateError = minDate && isValidDate(value) && isValidDate(minDate) && value < minDate;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        style={[
          styles.input,
          isFocused && styles.inputFocused,
          hasError && styles.inputError,
          hasMinDateError && styles.inputError,
        ]}
        value={value}
        onChangeText={handleChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        placeholderTextColor="#9ca3af"
        keyboardType="numeric"
        maxLength={10}
      />

      {hasError && (
        <Text style={styles.errorText}>Formato inválido. Usa YYYY-MM-DD</Text>
      )}
      {hasMinDateError && (
        <Text style={styles.errorText}>La fecha debe ser igual o posterior a {minDate}</Text>
      )}

      <View style={styles.quickActions}>
        <Pressable style={styles.quickButton} onPress={setToday}>
          <Text style={styles.quickButtonText}>Hoy</Text>
        </Pressable>
        <Pressable style={styles.quickButton} onPress={setTomorrow}>
          <Text style={styles.quickButtonText}>Mañana</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontWeight: '600',
    marginBottom: 6,
    color: '#111827',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
    fontSize: 15,
    color: '#111827',
  },
  inputFocused: {
    borderColor: '#2563eb',
    borderWidth: 2,
  },
  inputError: {
    borderColor: '#dc2626',
  },
  errorText: {
    color: '#dc2626',
    fontSize: 12,
    marginTop: 4,
  },
  quickActions: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
  },
  quickButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f3f4f6',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  quickButtonText: {
    color: '#374151',
    fontSize: 12,
    fontWeight: '600',
  },
});
