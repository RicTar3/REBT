# REBT Product Structure

## Objetivo

Dar a REBT una estructura de producto clara para dos usos principales:

- Estudiantes que necesitan entender el porque del calculo y practicar secuencias.
- Profesionales que necesitan llegar rapido a una decision tecnica en obra.

## Estructura recomendada

### 1. Ruta profesional

Entrada orientada a decision rapida:

- Protecciones
- Seccion y caida de tension
- Fusible
- Cortocircuito
- Puestas a tierra

Principio de diseno:

- Pocos campos visibles al inicio
- Resultado principal muy arriba
- Resumen tecnico comprimido
- Suposiciones y tablas plegadas por defecto

### 2. Ruta estudiante

Entrada orientada a comprension y practica:

- Examen REBT
- Intensidad y potencia
- Ley de Ohm
- Intensidad del neutro

Principio de diseno:

- Explicacion paso a paso
- Formula usada visible
- Errores frecuentes o pistas
- Progresion de dificultad

### 3. Uso mixto

Modulos que sirven tanto para aprender como para preparar trabajo real:

- Prevision de cargas
- Consumo energetico
- Simulador KPS6010

Principio de diseno:

- Misma logica de calculo
- Dos presentaciones futuras: `guiada` y `rapida`

## Que falta hoy

- Separacion clara de audiencias en navegacion
- Historial real de calculos
- Favoritos o accesos frecuentes
- Persistencia de escenarios
- Exportacion o resumen compartible
- Pruebas automaticas de los motores de calculo
- Un contrato comun entre version web y Android offline

## Orden de refactor recomendado

1. Reorganizar navegacion y pantalla inicial por rutas de uso.
2. Separar logica de calculo de la manipulacion del DOM.
3. Crear un registro unico de herramientas con metadatos de audiencia, categoria y prioridad.
4. Anadir historial, favoritos y escenarios guardados.
5. Crear modo `rapido` y modo `guiado` para los modulos mixtos.
6. Anadir tests para cada calculadora antes de posicionar la app como apoyo profesional.
