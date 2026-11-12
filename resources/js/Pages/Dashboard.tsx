import React from 'react';
import { Head } from '@inertiajs/react';
import { VetCareApp } from '@/Components/VetCareApp';

export default function Dashboard() {
  return (
    <>
      <Head title="Panel Clínico - VetCare OS" />
      <VetCareApp initialView="dashboard" />
    </>
  );
}
