import React from 'react';
import { Head } from '@inertiajs/react';
import { VetCareApp } from '@/Components/VetCareApp';

export default function Farmacia() {
  return (
    <>
      <Head title="Farmacia & Stock Clínico - VetCare OS" />
      <VetCareApp initialView="farmacia" />
    </>
  );
}
