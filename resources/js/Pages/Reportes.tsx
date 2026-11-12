import React from 'react';
import { Head } from '@inertiajs/react';
import { VetCareApp } from '@/Components/VetCareApp';

export default function Reportes() {
  return (
    <>
      <Head title="Reportes - VetCare OS" />
      <VetCareApp initialView="reportes" />
    </>
  );
}
