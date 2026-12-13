# Cuadra · Sistema contable SaaS para Perú

Sistema contable en la nube, multiempresa y por suscripción, para empresas y estudios contables peruanos.
"Cuadra" es un nombre provisional: se cambia con la variable `NEXT_PUBLIC_APP_NAME`.

**Fase 1 (esta versión):** sitio público con planes y cotización, cuentas por suscripción con topes por plan,
equipo con permisos por empresa, registro de compras y ventas con asientos automáticos, asientos manuales,
plan contable editable, Libro Diario, Libro Mayor, balance de comprobación, estado de resultados,
situación financiera, liquidación mensual de IGV y renta, centros de costo y exportación a Excel.
Ver [docs/PLAN-FASES.md](docs/PLAN-FASES.md) para lo que sigue.

---

## 1. Ejecutarlo en tu computadora (10 minutos)

Necesitas Node.js 22 o superior. Lo descargas de <https://nodejs.org> (versión LTS).
No necesitas instalar una base de datos: en desarrollo se usa una embebida (PGlite) que se guarda en `./.data`.

```bash
cd sistema-contable
npm install          # instala dependencias (solo la primera vez)
cp .env.example .env # crea tu archivo de configuración
npm run setup        # crea las tablas y carga datos de demostración
npm run dev          # inicia el sistema
```

Abre <http://localhost:3000>. Para entrar con datos de ejemplo:

- **Correo:** `demo@cuadra.pe`
- **Contraseña:** `demo12345`

O crea una cuenta nueva desde "Prueba gratis".

Otros comandos útiles:

| Comando | Para qué sirve |
|---|---|
| `npm test` | Corre las pruebas de la lógica contable y tributaria |
| `npm run lint` | Revisa los tipos de TypeScript |
| `npm run build` | Compila para producción |
| `npm run db:generate` | Genera una migración nueva después de cambiar el esquema |

## 2. Ponerlo en internet (producción)

Recomendación para empezar barato y escalar sin cambiar código:

1. Base de datos PostgreSQL: crea un proyecto gratis en [Neon](https://neon.tech) o [Supabase](https://supabase.com).
   Copia la cadena de conexión (empieza con `postgres://`).
2. Código en GitHub: crea un repositorio privado y sube esta carpeta (el `.gitignore` ya excluye lo que no debe subirse).
3. Hosting: en [Vercel](https://vercel.com) importa el repositorio. En *Environment Variables* agrega:
   - `DATABASE_URL` = la cadena de Neon/Supabase
   - `NEXT_PUBLIC_APP_NAME` = el nombre comercial
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` = tu número con código de país, sin `+` (ej. `51987654321`)
   - `APP_URL` = la URL final (ej. `https://app.tudominio.pe`)
4. Crea las tablas en la base de producción (una vez, y después de cada cambio de esquema), desde tu computadora:
   ```bash
   DATABASE_URL="postgres://..." npm run db:migrate
   ```
   No ejecutes `db:seed` en producción salvo que quieras la cuenta demo.
5. Dominio: compra tu dominio `.pe` o `.com` y conéctalo en Vercel, en la sección *Domains*.

## 3. Cuentas y servicios que necesitarás

| Para qué | Servicio sugerido | Cuándo |
|---|---|---|
| Base de datos | Neon o Supabase (PostgreSQL) | Ya (para publicar) |
| Hosting | Vercel (o Railway / Render) | Ya |
| Código | GitHub (repositorio privado) | Ya |
| Dominio | Punto.pe / Namecheap | Ya |
| Cobro con tarjeta | **Culqi** o **Mercado Pago** (aceptan soles y Yape) | Fase 2 |
| Correos (boletas, avisos) | Resend o Amazon SES | Fase 2–3 |
| Credenciales SUNAT (API SIRE, consulta de comprobantes) | Clave SOL + registro de cliente API en SUNAT, por cada empresa | Fase 2 |
| WhatsApp para recibir comprobantes | WhatsApp Business Platform (Meta) | Fase 4 |
| Legal | Libro de Reclamaciones (INDECOPI), términos y política de privacidad (Ley 29733) | Antes de vender |

## 4. Estructura del proyecto

```
src/
  app/                  Rutas (páginas, acciones de servidor, exportaciones)
    (marketing)/        Sitio público: inicio, planes, cotización
    (auth)/             Ingresar y crear cuenta
    panel/              Área privada (cuenta, equipo, suscripción)
      e/[companyId]/    Todo lo de una empresa: ventas, compras, libros, reportes, impuestos…
  core/                 Infraestructura compartida
    db/                 Conexión y esquema de base de datos (Drizzle ORM)
    auth/               Sesiones, contraseñas, roles
    tenancy/            Aislamiento entre clientes (cada cuenta solo ve lo suyo)
    lib/                Dinero en céntimos, periodos, utilidades
  modules/              Lógica de negocio por módulo (independiente de la interfaz)
    accounting/         Plan contable, asientos, comprobantes, estados financieros
    taxes/              IGV, renta, ITAN, parámetros por año (UIT)
    billing/            Planes, topes y pasarela de pago
    companies/          Empresas, RUC, regímenes, carteras
    identity/           Usuarios y equipo
    reports/            Consultas de reportes y Excel
    marketing/          Cotizaciones
  components/           Interfaz: sistema de diseño (ui/) y pantallas
drizzle/                Migraciones SQL versionadas
scripts/                Migrar y cargar datos demo
docs/                   Arquitectura y plan por fases
```

Detalle técnico en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## 5. Cosas a revisar antes de vender

- Los cálculos tributarios son referenciales: que un contador valide reglas, tasas y libros por régimen.
  Los parámetros (UIT, tasas) están en `src/modules/taxes/domain/params.ts` y se actualizan cada enero.
- Precios y topes de los planes: `src/modules/billing/plans.ts` (un solo archivo alimenta el sitio y las validaciones).
- Nombre y colores: `NEXT_PUBLIC_APP_NAME` y las variables de `src/app/globals.css`.
