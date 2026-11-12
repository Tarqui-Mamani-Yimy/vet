import React from 'react';
import { Head } from '@inertiajs/react';
import { VetCareApp } from '@/Components/VetCareApp';

export default function Catalogos() {
  return (
    <>
      <Head title="Catálogos - VetCare OS" />
      <VetCareApp initialView="catalogos" />
    </>
  );
}
