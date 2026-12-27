@echo off
setlocal
php "%~dp0artisan" leads:database %1
