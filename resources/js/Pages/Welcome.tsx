import React from 'react';
import { Head } from '@inertiajs/react';
import { VetCareApp } from '@/Components/VetCareApp';

export default function Welcome() {
  return (
    <>
      <Head title="VetCare OS - Central Clínica" />
      <VetCareApp initialView="dashboard" />
    </>
  );
}
