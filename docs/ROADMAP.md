# Roadmap del Proyecto - Sistema de Inventario Larantella

## FASE 1: Urgente (Proximas 2 semanas)

### 1. Sistema de Pagos
- [x] Agregar metodo de pago a Rental (CASH, TRANSFER, CARD, DEPOSIT, PENDING)
- [x] Modelo Payment separado para multiples pagos por renta
- [x] Adelanto y saldo pendiente
- [x] Estado de pago dinamico (PAID, PARTIAL, PENDING)
- [x] Backend: Schema, DTOs, Service, Controller
- [x] Mobile: Tipos y API client
- [x] Mobile: CreateRentalScreen - captura de anticipo y metodo de pago
- [x] Mobile: RentalsPanelScreen - mostrar pagos, agregar pagos adicionales
- [x] Navegacion y configuracion de nuevas pantallas

### 2. Deposito de Garantia
- [x] Campos de deposito en modelo Rental (depositAmount, depositStatus)
- [x] Backend: endpoint PATCH /:id/deposit
- [x] Mobile: CreateRentalScreen - captura de deposito
- [x] Mobile: RentalsPanelScreen - gestionar deposito (devolver/deducir)

### 3. Reporte Basico de Ingresos
- [x] Backend: endpoint GET /reports/income con filtro por fechas
- [x] Mobile: tipos e interfaz IncomeReport
- [x] Mobile: IncomeReportScreen - vista de ingresos del mes
- [x] Filtrar por rango de fechas
- [x] Mostrar rentas pendientes de cobro

### 4. Actualizacion de PDFs
- [x] Incluir info de pagos en recibo PDF
- [x] Mostrar deposito, anticipos, saldo pendiente

---

## FASE 2: Importante (1 mes)

### 4. Calendario de Rentas
- [ ] Vista mensual con rentas programadas
- [ ] Disponibilidad por producto en fecha especifica
- [ ] Indicadores visuales de estado

### 5. Estados Detallados de Renta
- [ ] Flujo completo: Cotizada -> Confirmada -> Entregada -> Devuelta
- [ ] Transiciones de estado con validacion
- [ ] Historial de cambios de estado

### 6. Base de Datos de Clientes
- [ ] Modelo Customer separado
- [ ] Autocompletar en nueva renta
- [ ] Historial de rentas por cliente
- [ ] Datos de contacto y direcciones guardadas

---

## FASE 3: Escalamiento (2-3 meses)

### 7. Recordatorios Automaticos WhatsApp
- [ ] Recordatorio de fecha de devolucion
- [ ] Notificacion de pagos vencidos
- [ ] Confirmacion de entrega

### 8. Reportes Avanzados y Graficas
- [ ] Exportar reportes a Excel/PDF
- [ ] Graficas de ingresos por periodo
- [ ] Analisis de metodos de pago mas usados
- [ ] Dashboard financiero

### 9. Sistema de Roles de Usuario
- [ ] Roles: Admin, Empleado, Solo lectura
- [ ] Permisos por modulo
- [ ] Registro de actividad por usuario

### 10. App Web para Clientes
- [ ] Cotizar online
- [ ] Ver disponibilidad de productos
- [ ] Historial de rentas del cliente

---

## Nice to Have (Sin fecha definida)

- [ ] Galeria de fotos de eventos
- [ ] Sistema de resenas
- [ ] Cotizador visual
- [ ] Notificaciones push
- [ ] Dashboard con KPIs
- [ ] Integracion con pasarelas de pago (Stripe, MercadoPago)
- [ ] Mapa de entregas del dia
- [ ] Pagos recurrentes/suscripciones
- [ ] Facturacion electronica
- [ ] Multi-moneda
