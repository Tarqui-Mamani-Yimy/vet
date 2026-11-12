import React from 'react';
import { Head } from '@inertiajs/react';
import { VetCareApp } from '@/Components/VetCareApp';

export default function Permisos() {
  return (
    <>
      <Head title="Matriz de Permisos - VetCare OS" />
      <VetCareApp initialView="permisos" />
    </>
  );
}
