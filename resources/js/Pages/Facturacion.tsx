import React from 'react';
import { Head } from '@inertiajs/react';
import { VetCareApp } from '@/Components/VetCareApp';

export default function Facturacion() {
  return (
    <>
      <Head title="Facturación & Caja - VetCare OS" />
      <VetCareApp initialView="facturacion" />
    </>
  );
}
