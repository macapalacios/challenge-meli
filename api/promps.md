# Prompts para Cursor en Proyecto Node.js + Express + TypeScript

Esta es una guía de prompts efectivos para desarrollar y mantener un proyecto backend profesional.

## 🚀 Prompt Inicial - Agregar funcionalidades profesionales

### ✅ Prompt completo para transformar proyecto básico

```txt
Quiero que agregues a este proyecto backend en Node.js + Express + TypeScript las siguientes funcionalidades:

1. **Swagger** para documentación de la API en la ruta `/api-docs`, usando `swagger-ui-express` y un archivo YAML o JSON.
2. **Jest**, **Chai** y **Supertest** configurados para testing (con un ejemplo básico de prueba de endpoint GET `/health`).
3. Un **handler genérico de errores**, centralizado, que capture errores comunes de Express y errores personalizados.
4. Middlewares para:
   - **Autenticación** usando JWT (por ejemplo, `Authorization: Bearer <token>`)
   - **Autorización** basada en roles o permisos
   - **Validación y sanitización** de inputs usando `express-validator`
5. Integración con un **ORM** aunque la base de datos sea un json
6. Separación de capas: rutas, controladores, servicios, middlewares, modelos.
7. Archivos `tsconfig.json`, `.env.example`, y configuración de scripts en `package.json` (build, dev, test).
8. Incluir documentación mínima en `README.md` con instrucciones para correr el proyecto y ejecutar los tests.

No sobreescribas archivos existentes sin confirmación, y usá las convenciones del código ya presente.
```

## 🔧 Prompts para Correcciones y Mejoras

### ✅ Migración a TypeScript
```txt
add typescript
```

### ✅ Variables de entorno
```txt
add variables de entorno para base de datos y puerto
```

### ✅ Corrección de errores de dependencias
```txt
fixeaz error de node_module
```

### ✅ Arreglo de controladores
```txt
fixea controller for api
```

## 🧪 Prompts para Testing

### ✅ Corrección de tests
```txt
fixea el test de products
```

## 📝 Prompts para Documentación

### ✅ Actualización de Swagger
```txt
actualiza swagger unicamente con el contexto proporcionado
```

## 🔍 Prompts para Validación de Tipos

### ✅ Validación completa de tipos
```txt
validar los tipos de datos para, producto, usuario, auth
```

### ✅ Sanitización y validación de parámetros
```txt
sanitiza y luego valida todos los parametros de entrada para cada endpoint habilitado. Recuerda utilizar las librerias ya instaladas previamente como express-validator. Rehace por completo el archivo validation.ts con lo mas basico requerido
```

### ✅ Conversión de comentarios a JSDoc
```txt
elimina los comentarios y describelos con jsdoc
```

### ✅ Validación de autenticación en rutas específicas
```txt
validemos la authenticacion de la ruta de producto/id
```

### ✅ Sincronización de variables de entorno
```txt
utiliza el archivo de .env.example con lo configurado en config/enviroment.ts , mantenerlo actualizado en el proyecto
```

## 📋 Prompts de Mantenimiento

### ✅ Actualización de archivos
```txt
update file
```

## 📖 CÓMO USAR ESTE INSTRUCTIVO

### 🎯 **REGLA PRINCIPAL**: 
**Siempre agrega nuevas instrucciones a este archivo cuando encuentres soluciones efectivas. Este archivo debe ser tu primera referencia antes de crear nuevos prompts.**

### 📝 **Proceso recomendado:**
1. **Consulta este archivo** antes de escribir cualquier prompt
2. **Copia el prompt exacto** de la sección correspondiente
3. **Modifica solo** los detalles específicos de tu caso
4. **Agrega nuevos prompts** exitosos a este archivo para futuras referencias

## 💡 Tips para usar estos prompts:

1. **Sé específico**: Siempre menciona qué parte del proyecto necesitas modificar
2. **Contexto**: Proporciona información sobre errores o problemas específicos
3. **Incremental**: Usa prompts pequeños para cambios puntuales
4. **Validación**: Siempre pide validación de tipos después de cambios grandes
5. **Testing**: Ejecuta tests después de cada cambio significativo
6. **Documentación**: Actualiza este archivo con cada nuevo prompt efectivo

## 🚨 Prompts de emergencia:

### Para errores de compilación TypeScript:
```txt
arregla todos los errores de TypeScript en el proyecto
```

### Para errores de tests:
```txt
arregla los tests que están fallando y actualiza las assertions según los nuevos tipos
```

### Para problemas de dependencias:
```txt
revisa y corrige las dependencias del package.json, resuelve conflictos de versiones
```

## 🔄 Flujo de Trabajo Recomendado

### 📐 **Patrón para nuevas funcionalidades:**
1. `crear tipos e interfaces para [funcionalidad]`
2. `implementar modelo de datos para [entidad]`
3. `crear controlador para [operaciones CRUD]`
4. `agregar rutas para [endpoints]`
5. `actualizar swagger con [nuevos endpoints]`
6. `crear tests para [funcionalidad]`
7. `validar tipos de datos para [entidad]`

### 🐛 **Patrón para debugging:**
1. `analiza el error en [archivo/función específica]`
2. `revisa las dependencias relacionadas con [error]`
3. `corrige [tipo específico de error]`
4. `ejecuta tests para verificar la corrección`
5. `actualiza documentación si es necesario`

## 🛠️ Prompts Específicos por Tecnología

### 🗃️ **Base de datos y ORM**
```txt
configura Sequelize con SQLite para desarrollo y migrations
```

```txt
crea seeders para poblar la base de datos con datos de prueba
```

### 🔐 **Autenticación y Seguridad**
```txt
implementa middleware de autenticación JWT con refresh tokens
```

```txt
agrega rate limiting y security headers con helmet
```

### 📊 **API y Endpoints**
```txt
implementa paginación estándar para endpoints de listado
```

```txt
agrega filtros avanzados y búsqueda para [entidad]
```

### 🧪 **Testing Avanzado**
```txt
configura coverage reports y CI/CD para tests
```

```txt
crea mocks para [servicio externo/base de datos]
```

## 🔍 Prompts para Refactoring

### ✅ **Limpieza de código**
```txt
refactoriza [archivo] siguiendo principios SOLID y clean code
```

### ✅ **Optimización de performance**
```txt
optimiza queries de base de datos en [controlador/servicio]
```

### ✅ **Separación de responsabilidades**
```txt
separa lógica de negocio de [controlador] a servicios dedicados
```

## 📚 Prompts para Documentación

### ✅ **README técnico**
```txt
actualiza README.md con instrucciones de instalación, desarrollo y deployment
```

### ✅ **Comentarios de código**
```txt
agrega JSDoc comments a [archivo/función] con ejemplos de uso
```

### ✅ **Documentación de API**
```txt
mejora documentación Swagger con ejemplos de request/response y casos de error
```

## 🎨 Prompts para Estructura y Arquitectura

### ✅ **Organización de archivos**
```txt
reorganiza estructura de carpetas siguiendo mejores prácticas de Node.js
```

### ✅ **Configuración de entorno**
```txt
configura diferentes entornos (development, staging, production) con variables específicas
```

### ✅ **Logging y Monitoring**
```txt
implementa sistema de logging con Winston y correlación de requests
```

## 📋 INSTRUCCIONES DE MANTENIMIENTO DE ESTE ARCHIVO

### ⚡ **Cuándo agregar nuevos prompts:**
- Cuando resuelvas un problema complejo
- Cuando encuentres una solución eficiente
- Cuando descubras un patrón repetitivo
- Cuando Cursor responda muy bien a un prompt específico

### 📝 **Formato para nuevos prompts:**
```markdown
### ✅ [Descripción clara del problema/funcionalidad]
```txt
[prompt exacto que funcionó]
```
```

### 🔄 **Revisión periódica:**
- Actualiza prompts obsoletos cada sprint/mes
- Elimina prompts que ya no son relevantes
- Reorganiza secciones según frecuencia de uso
- Agrega ejemplos de respuestas exitosas

## 🎯 EJEMPLOS DE USO EXITOSO

### ✅ **Ejemplo: Validación de tipos**
**Prompt usado**: `validar los tipos de datos para, producto, usuario, auth`
**Resultado**: Cursor unificó todas las interfaces, corrigió inconsistencias y creó tipos comunes
**Lección**: Ser específico sobre las entidades a validar

### ✅ **Ejemplo: Corrección de tests**
**Prompt usado**: `fixea el test de products`
**Resultado**: Cursor identificó problemas de imports, tipos y assertions
**Lección**: Los prompts directos funcionan mejor para debugging

### ✅ **Ejemplo: Sanitización y validación completa**
**Prompt usado**: `sanitiza y luego valida todos los parametros de entrada para cada endpoint habilitado`
**Resultado**: Cursor implementó validaciones robustas con escape HTML, prevención de SQL injection, XSS, prototype pollution, y validaciones específicas para cada endpoint
**Lección**: Los prompts de seguridad requieren ser específicos sobre todas las amenazas a prevenir

### ✅ **Ejemplo: Validación para endpoints mockeados**
**Prompt usado**: `valida el formato en que se debe enviar el middleware de auth login si mi respuesta esta mockeada y sin usar un controlller auth`
**Resultado**: Cursor creó validaciones específicas para endpoints mockeados vs reales, separando la lógica y documentando el uso correcto
**Lección**: Para endpoints de desarrollo/testing, especificar claramente que están mockeados ayuda a crear validaciones apropiadas

### ✅ **Ejemplo: Conversión de comentarios a JSDoc**
**Prompt usado**: `elimina los comentarios y describelos con jsdoc`
**Resultado**: Cursor convirtió todos los comentarios simples a formato JSDoc profesional con @param, @returns, @example, @throws, @module, @description, etc.
**Lección**: JSDoc mejora significativamente la documentación del código y facilita la generación automática de documentación

### ✅ **Ejemplo: Validación de autenticación en rutas específicas**
**Prompt usado**: `validemos la authenticacion de la ruta de producto/id`
**Resultado**: Cursor identificó que faltaba el middleware de autenticación completo, implementó `authenticate()` que verifica JWT y establece req.user, corrigió la secuencia de middlewares en las rutas protegidas, y creó un script de pruebas completo
**Lección**: Para rutas protegidas, es crucial verificar toda la cadena de autenticación: validación → autenticación → autorización → controlador

### ✅ **Ejemplo: Sincronización de variables de entorno**
**Prompt usado**: `utiliza el archivo de .env.example con lo configurado en config/enviroment.ts , mantenerlo actualizado en el proyecto`
**Resultado**: Cursor sincronizó completamente el archivo env.example con config/environment.ts, agregó configuraciones JWT centralizadas, implementó validaciones robustas de configuración, documentó todas las variables con JSDoc, y creó un script de sincronización automática
**Lección**: Mantener sincronizados los archivos de configuración es crucial para evitar errores de configuración y facilitar el deployment

### ✅ **Ejemplo: Configuración de linting**
**Prompt usado**: `agrega linter al proyecto`
**Resultado**: Cursor configuró ESLint con reglas específicas para TypeScript, agregó scripts de lint, integró con VSCode y configuró pre-commit hooks
**Lección**: Un linter bien configurado mejora la calidad del código y mantiene consistencia en el proyecto

---

## 📞 PROMPT DE ACTUALIZACIÓN DE ESTE ARCHIVO

```txt
agrega siempre las instrucciones que necesites al archivo de promps.md y usalos como instructivo
```

**Usa este prompt para recordarme que debo mantener actualizado este archivo con cada nueva solución exitosa.**
