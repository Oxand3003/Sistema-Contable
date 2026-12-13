# Plan por fases y trazabilidad de requerimientos

Estado: ✅ hecho · 🟡 parcial · ⏳ planificado

## Fase 1: Base del producto (entregada)

| RF | Requerimiento | Estado | Dónde |
|---|---|---|---|
| RF01 | Asientos automáticos según reglas | ✅ | Configuración → Reglas; `accounting/domain/documents.ts` |
| RF05 | Contabilidad por unidad de negocio, proyecto y centro de costo | 🟡 | Se registran por línea; falta reporte filtrado por centro |
| RF06 | Plan contable editable por empresa | ✅ | Plan contable |
| RF07 | Registro de Ventas, Compras, Diario, Mayor | 🟡 | Faltan Diario Simplificado y Caja y Bancos |
| RF08 | Balance de comprobación, situación financiera y resultados, por mes o año | ✅ | Reportes |
| RF09 | Libros según régimen | 🟡 | Menú y tablero por régimen; falta medir el tope de 300 UIT automáticamente |
| RF04 | Liquidación mensual IGV, renta, percepciones, retenciones, saldo a favor, ITAN | 🟡 | Impuestos. ITAN calculado en dominio, falta pantalla; coeficiente RG por configurar |
| RF11 | Exportar a Excel | ✅ | Botón Excel en cada registro y reporte |
| RF26 | Asignar empresas a asistentes | ✅ | Equipo |
| RF28 | Carteras de clientes | ✅ | Mis empresas |
| RF29 | Ingreso por cliente | ✅ | Honorario por empresa y total del estudio |
| RF30 | Ordenar por último dígito del RUC | ✅ | Mis empresas |
| RF39 | Planes con precios y botón de cotización | ✅ | Sitio público |
| RF40 | Formulario de cotización | ✅ | /cotizacion |
| RF42 | Contacto por WhatsApp | 🟡 | Botón flotante; falta directorio de contadores |
| Reglas de plan | Topes de empresas y usuarios | ✅ | `billing/limits.ts`, probado |

## Fase 2: SUNAT, cobros y cierre (siguiente)

- RF12–RF13: descargar propuesta SIRE y generar asientos (API SIRE con credenciales por empresa).
- RF14, RF35–RF38: validador de comprobantes con la API de consulta de SUNAT, carga masiva y resultado en Excel.
- RF17: tipo de cambio diario automático (tarea programada).
- RF10: libros electrónicos PLE y registros SIRE en TXT.
- RF02: asientos de apertura y cierre del ejercicio.
- RF15–RF16: importación desde Excel y desde otros sistemas.
- RF03: importaciones de bienes y servicios (DUA, percepción aduanera).
- RF41: Libro de Reclamaciones en dos pasos con adjuntos (requisito legal, prioridad alta).
- Cobro recurrente con Culqi o Mercado Pago, facturación electrónica de la suscripción, recuperación de contraseña y correos.

## Fase 3: Planillas y panel del estudio

- RF18–RF25: trabajadores, EsSalud, AFP/ONP (comisiones SBS), quinta categoría, gratificaciones, CTS, liquidaciones,
  vacaciones, boletas por correo, PLAME y AFPNET.
- RF27: control de declaraciones presentadas y pendientes por cliente con cronograma SUNAT.

## Fase 4: Móvil y WhatsApp

- RF31–RF34: app para que el cliente envíe comprobantes, lectura de facturas por foto (OCR/IA), recepción por WhatsApp,
  alertas de bancarización y detracción.
- RF42: directorio público de contadores.
