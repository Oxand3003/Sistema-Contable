# Arquitectura

## Decisión principal: monolito modular

Una sola aplicación Next.js (App Router) con módulos de negocio bien separados. Es lo más rápido de construir
y operar para un equipo pequeño, y cada módulo puede extraerse a un servicio propio el día que haga falta
(por ejemplo, la integración con SUNAT o planillas) sin reescribir el resto.

| Capa | Tecnología | Por qué |
|---|---|---|
| Interfaz y servidor | Next.js 16 + React 19 + TypeScript | Un solo despliegue, render en servidor, Server Actions para formularios |
| Estilos | Tailwind CSS 4 con tokens propios | Modo claro/oscuro con variables CSS; cambiar marca = editar un archivo |
| Base de datos | PostgreSQL + Drizzle ORM | Transacciones (clave en contabilidad), SQL tipado, migraciones versionadas |
| Desarrollo local | PGlite (PostgreSQL embebido) | Cero instalación: `npm run setup` y listo |
| Pruebas | Vitest | La lógica contable es pura y se prueba sin base de datos |

## Capas dentro de cada módulo

```
modules/<módulo>/
  domain/      Reglas puras: sin base de datos ni React. Ej. IGV, partida doble, estados financieros.
  service.ts   Casos de uso: validan permisos y topes, abren transacciones, llaman al dominio.
app/...        Páginas y acciones: leen el formulario, validan con zod y llaman al servicio.
```

La interfaz nunca toca la base de datos directamente; siempre pasa por un servicio que recibe el
**contexto del inquilino** (`TenantContext`: usuario, cuenta, rol y plan).

## Multi-inquilino (multi-tenant)

- **Cuenta** = el suscriptor (un estudio contable o una empresa). Tiene una suscripción y miembros.
- **Empresa** = cada RUC cuya contabilidad se lleva. Pertenece a una cuenta.
- Todas las tablas de negocio tienen `account_id`; las contables también `company_id`.
- `core/tenancy/companies.ts → requireCompany()` es el único punto de entrada a una empresa:
  verifica que sea de la cuenta y, si el usuario es asistente, que la tenga asignada (RF26).
- Roles: `owner` (administra suscripción y equipo), `accountant` (todo lo contable), `assistant` (solo empresas asignadas).
- Siguiente endurecimiento recomendado: Row-Level Security de PostgreSQL usando `account_id`.

## Suscripciones y topes

- Catálogo de planes en código (`modules/billing/plans.ts`): precio, empresas, usuarios y funciones.
- Topes puros y probados en `modules/billing/limits.ts`; se aplican al crear empresas, agregar usuarios y bajar de plan.
  La creación de empresas cuenta dentro de la misma transacción para evitar carreras.
- Pasarela de pago como puerto (`modules/billing/gateway.ts`). Hoy: manual. Fase 2: Culqi/Mercado Pago con webhooks.

## Modelo contable

- Plan contable PCGE copiado a cada empresa y editable (RF06). La naturaleza se deriva del primer dígito del código.
- `journal_entries` + `journal_lines`: partida doble validada antes de guardar (Debe = Haber, sin líneas en ambos lados,
  solo cuentas de detalle). Correlativo por empresa y periodo.
- `tax_documents`: Registro de Compras y Ventas. Cada comprobante genera su asiento con las **reglas de contabilización**
  configurables de la empresa (RF01). Las notas de crédito invierten el asiento. Moneda extranjera se convierte con el tipo de cambio.
- Centros de costo / proyectos / unidades de negocio como dimensión en cada línea (RF05).
- Dinero en **céntimos enteros** en el dominio y `NUMERIC(16,2)` en la base: nunca coma flotante.
- Reportes calculados al vuelo desde los movimientos. Cuando el volumen crezca: tabla de saldos por cuenta y periodo
  actualizada en cada asiento, o vistas materializadas.

## Escalar sin reescribir

| Cuando pase esto | Haz esto |
|---|---|
| Muchas empresas por cuenta y reportes lentos | Saldos por periodo precalculados; índices ya creados por empresa/fecha |
| Integraciones lentas (SUNAT, SBS, correos) | Cola de trabajos (p. ej. Inngest, Trigger.dev o pg-boss) fuera del request |
| Archivos (Libro de Reclamaciones, fotos de facturas) | Almacenamiento S3 / Cloudflare R2 con URLs firmadas |
| App móvil (Fase 4) | Exponer los servicios existentes como API REST/JSON; la lógica ya está separada de la UI |
| Equipo más grande | Separar `modules/*` en paquetes de un monorepo; los límites ya existen |
