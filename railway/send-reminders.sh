#!/bin/sh
# Railway cron service: run once a day (schedule "0 12 * * *" = 08:00 in Bolivia, UTC-4).
set -e

php artisan vaccines:send-reminders
php artisan appointments:send-reminders
