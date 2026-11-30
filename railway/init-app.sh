#!/bin/sh
# Railway pre-deploy command: runs before each new release starts serving traffic.
set -e

php artisan migrate --force

# Demo data. Every seeder below is idempotent, so redeploys add nothing twice.
php artisan db:seed --class=Database\\Seeders\\DemoUsersSeeder --force
php artisan db:seed --class=Database\\Seeders\\MedicationCatalogSeeder --force
php artisan db:seed --class=Database\\Seeders\\VaccineCatalogSeeder --force
php artisan db:seed --class=Database\\Seeders\\ServiceCatalogSeeder --force
php artisan db:seed --class=Database\\Seeders\\DemoDataSeeder --force

