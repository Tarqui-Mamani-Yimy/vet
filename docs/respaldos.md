# Respaldos y recuperación

Procedimiento de respaldo y recuperación del sistema de la clínica (requerimiento RU-SIS-04: "Se realizan respaldos periódicos y existe un procedimiento de recuperación").

## Qué se respalda

Cada respaldo es una carpeta con la fecha y la hora de creación (por ejemplo `2026-11-13_020000`) y contiene:

| Archivo | Contenido |
| --- | --- |
| `database.dump` | Toda la base de datos: propietarios, mascotas, historias clínicas, citas, tratamientos, vacunas, cobros, cajas y bitácora. |
| `files.tar.gz` | Los archivos adjuntos de las historias clínicas (laboratorio, radiografías, ecografías) y el logo de la clínica. |
| `manifest.json` | Fecha, tamaños y huellas de verificación (SHA-256) de los dos archivos anteriores. |

## Dónde se guardan

En la carpeta configurada en la variable `BACKUP_PATH` del archivo `.env`. Si no está definida, se usa `storage/app/backups` dentro del proyecto.

Se conservan los últimos respaldos indicados en `BACKUP_KEEP` (14 por defecto). Los más antiguos se eliminan solo después de crear correctamente uno nuevo.

> **Importante:** un respaldo guardado en el mismo equipo no protege contra la falla del disco, el robo o el daño del equipo. Copie los respaldos fuera de la máquina como se explica más abajo.

## Respaldo automático diario

El sistema crea un respaldo todos los días a las 02:00. Para que funcione, el servidor debe ejecutar el programador de tareas de Laravel cada minuto. Agregue esta línea al cron del usuario que ejecuta la aplicación (`crontab -e`):

```
* * * * * cd /ruta/del/proyecto && php artisan schedule:run >> /dev/null 2>&1
```

Para comprobar que la tarea está registrada:

```
php artisan schedule:list
```

## Crear un respaldo manual

Recomendado antes de cualquier actualización del sistema:

```
php artisan backup:run
```

Si termina con error, no queda ningún respaldo a medias y el intento fallido se registra en la bitácora.

## Ver los respaldos disponibles

```
php artisan backup:list
```

Muestra cada respaldo con su fecha, tamaño y el estado de verificación. Si un respaldo aparece como dañado, sus archivos no coinciden con las huellas del `manifest.json` y **no debe usarse**.

## Copiar los respaldos fuera del equipo

Copie periódicamente (al menos una vez por semana) la carpeta de respaldos a un medio externo: disco USB, NAS de la clínica o almacenamiento en la nube. Por ejemplo, con un disco USB montado en `/media/respaldo`:

```
rsync -a storage/app/backups/ /media/respaldo/proyday/
```

Los respaldos contienen datos clínicos y personales: guarde las copias en un lugar con acceso restringido.

## Recuperar el sistema

1. Verifique qué respaldo usar con `php artisan backup:list` y elija uno en estado correcto.
2. Si el sistema está en uso, avise al personal: la recuperación **reemplaza** los datos actuales por los del respaldo, y lo registrado después de ese respaldo se pierde.
3. Ejecute la recuperación indicando el nombre del respaldo:

   ```
   php artisan backup:restore 2026-11-13_020000
   ```

   El sistema verifica las huellas antes de empezar y pide confirmación. En producción exige además la opción `--force`.

4. Para recuperar solo una parte:

   ```
   php artisan backup:restore 2026-11-13_020000 --database-only
   php artisan backup:restore 2026-11-13_020000 --files-only
   ```

5. Ingrese al sistema y compruebe que las historias clínicas, las citas y los adjuntos se ven correctamente. La recuperación queda registrada en la bitácora.

### Recuperar en un equipo nuevo

1. Instale el proyecto y configure el `.env` con los datos de la nueva base de datos.
2. Ejecute `php artisan migrate` para crear la base vacía.
3. Copie la carpeta del respaldo dentro de `BACKUP_PATH`.
4. Siga los pasos de la sección anterior.

## Requisitos

- Las herramientas `pg_dump` y `pg_restore` de PostgreSQL deben estar instaladas, en la misma versión mayor que el servidor de base de datos (actualmente 17). Si no están en el `PATH`, indique su ubicación con `PG_DUMP_PATH` y `PG_RESTORE_PATH` en el `.env`.
