import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchIncomeReport } from '../api/rentals';
import { IncomeReport, PaymentStatus } from '../api/types';
import { DateInput } from '../components/DateInput';
import { getErrorMessage } from '../api/errors';

const STATUS_LABELS: Record<PaymentStatus, string> = {
  PAID: 'Pagado',
  PARTIAL: 'Parcial',
  PENDING: 'Pendiente',
};

export const IncomeReportScreen = () => {
  const today = new Date().toISOString().slice(0, 10);
  const firstOfMonth = `${today.slice(0, 8)}01`;

  const [startDate, setStartDate] = useState(firstOfMonth);
  const [endDate, setEndDate] = useState(today);
  const [report, setReport] = useState<IncomeReport | null>(null);
  const [loading, setLoading] = useState(false);

  const loadReport = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchIncomeReport({
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      setReport(data);
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error, 'No se pudo cargar el reporte'));
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  const formatDate = (value: string) => new Date(value).toLocaleDateString();

  const renderRentalRow = ({ item }: { item: IncomeReport['rentals'][number] }) => {
    const statusLabel = STATUS_LABELS[item.paymentStatus];
    return (
      <View style={styles.rentalRow}>
        <View style={styles.rentalInfo}>
          <Text style={styles.rentalCustomer}>{item.customerName}</Text>
          <Text style={styles.rentalDate}>
            {formatDate(item.rentalDate)} - {formatDate(item.returnDate)}
          </Text>
        </View>
        <View style={styles.rentalAmounts}>
          <Text style={styles.rentalTotal}>$ {item.totalAmount}</Text>
          <Text style={[
            styles.rentalStatus,
            item.paymentStatus === 'PAID' ? styles.statusPaid
              : item.paymentStatus === 'PARTIAL' ? styles.statusPartial
              : styles.statusPending,
          ]}>
            {statusLabel}
          </Text>
          {item.balance > 0 && (
            <Text style={styles.rentalBalance}>Saldo: $ {item.balance}</Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Image source={require('../../assets/icon.png')} style={styles.logo} />
          <Text style={styles.title}>Reporte de ingresos</Text>
        </View>
        <Text style={styles.subtitle}>Consulta los ingresos por periodo</Text>
      </View>

      <View style={styles.dateFilters}>
        <View style={styles.dateField}>
          <DateInput label="Desde" value={startDate} onChange={setStartDate} />
        </View>
        <View style={styles.dateField}>
          <DateInput label="Hasta" value={endDate} onChange={setEndDate} minDate={startDate} />
        </View>
      </View>

      <Pressable style={styles.loadButton} onPress={loadReport} disabled={loading}>
        <Text style={styles.loadButtonText}>{loading ? 'Cargando...' : 'Generar reporte'}</Text>
      </Pressable>

      {report && (
        <>
          <View style={styles.totalsBox}>
            <Text style={styles.totalsTitle}>Resumen del periodo</Text>
            <View style={styles.totalsGrid}>
              <View style={styles.totalCard}>
                <Text style={styles.totalCardValue}>$ {report.totals.totalRevenue}</Text>
                <Text style={styles.totalCardLabel}>Total facturado</Text>
              </View>
              <View style={styles.totalCard}>
                <Text style={[styles.totalCardValue, { color: '#16a34a' }]}>$ {report.totals.totalCollected}</Text>
                <Text style={styles.totalCardLabel}>Cobrado</Text>
              </View>
              <View style={styles.totalCard}>
                <Text style={[styles.totalCardValue, { color: '#dc2626' }]}>$ {report.totals.totalPending}</Text>
                <Text style={styles.totalCardLabel}>Pendiente</Text>
              </View>
              <View style={styles.totalCard}>
                <Text style={styles.totalCardValue}>{report.totals.totalRentals}</Text>
                <Text style={styles.totalCardLabel}>Rentas</Text>
              </View>
            </View>

            {(report.totals.totalDepositsHeld > 0 || report.totals.totalDepositsReturned > 0 || report.totals.totalDepositsDeducted > 0) && (
              <View style={styles.depositsSection}>
                <Text style={styles.depositsSectionTitle}>Depósitos</Text>
                <View style={styles.depositRow}>
                  <Text style={styles.depositLabel}>Retenidos</Text>
                  <Text style={styles.depositValue}>$ {report.totals.totalDepositsHeld}</Text>
                </View>
                <View style={styles.depositRow}>
                  <Text style={styles.depositLabel}>Devueltos</Text>
                  <Text style={styles.depositValue}>$ {report.totals.totalDepositsReturned}</Text>
                </View>
                <View style={styles.depositRow}>
                  <Text style={styles.depositLabel}>Deducidos</Text>
                  <Text style={styles.depositValue}>$ {report.totals.totalDepositsDeducted}</Text>
                </View>
              </View>
            )}
          </View>

          <Text style={styles.listTitle}>Detalle por renta ({report.rentals.length})</Text>
        </>
      )}

      <FlatList
        data={report?.rentals ?? []}
        keyExtractor={(item) => item.id}
        renderItem={renderRentalRow}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadReport} />}
        ListEmptyComponent={
          loading ? <ActivityIndicator /> : report ? <Text style={styles.empty}>No hay rentas en este periodo</Text> : null
        }
        contentContainerStyle={(report?.rentals.length ?? 0) === 0 ? styles.emptyContainer : styles.listContent}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 16,
  },
  header: {
    paddingVertical: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 45,
    height: 45,
    marginRight: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    color: '#6b7280',
    marginTop: 4,
  },
  dateFilters: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  dateField: {
    flex: 1,
  },
  loadButton: {
    backgroundColor: '#0f766e',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  loadButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  totalsBox: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  totalsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  totalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  totalCard: {
    width: '47%',
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  totalCardValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  totalCardLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  depositsSection: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  depositsSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  depositRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  depositLabel: {
    fontSize: 13,
    color: '#374151',
  },
  depositValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  listTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  listContent: {
    paddingBottom: 24,
  },
  rentalRow: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  rentalInfo: {
    flex: 1,
    marginRight: 12,
  },
  rentalCustomer: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  rentalDate: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  rentalAmounts: {
    alignItems: 'flex-end',
  },
  rentalTotal: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  rentalStatus: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 9999,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 4,
    overflow: 'hidden',
  },
  statusPaid: {
    backgroundColor: '#dcfce7',
    color: '#16a34a',
  },
  statusPartial: {
    backgroundColor: '#fef3c7',
    color: '#d97706',
  },
  statusPending: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
  },
  rentalBalance: {
    fontSize: 11,
    color: '#dc2626',
    fontWeight: '600',
    marginTop: 2,
  },
  empty: {
    textAlign: 'center',
    marginTop: 24,
    color: '#6b7280',
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
});
