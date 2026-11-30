import React, { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { PageProps, Pet, PetPhoto } from '../types';

const MAX_PHOTOS = 12;

interface PetPhotoGalleryProps {
  pet: Pet;
  canManage: boolean;
}

export function PetPhotoGallery({ pet, canManage }: PetPhotoGalleryProps) {
  const { errors } = usePage<PageProps & { errors: Record<string, string> }>().props;
  const photos = pet.photos ?? [];
  const [selectedId, setSelectedId] = useState<number | null>(photos[0]?.id ?? null);
  const [uploading, setUploading] = useState(false);
  const selected = photos.find((photo) => photo.id === selectedId) ?? photos[0] ?? null;
  const canUpload = canManage && pet.status === 'activo' && photos.length < MAX_PHOTOS;

  const upload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    router.post(`/mascotas/${pet.id}/fotos`, { photo: file }, {
      forceFormData: true,
      preserveScroll: true,
      onFinish: () => setUploading(false),
    });
  };

  const makePrimary = (photo: PetPhoto) => {
    router.patch(`/mascotas/${pet.id}/fotos/${photo.id}/principal`, {}, { preserveScroll: true });
  };

  const remove = (photo: PetPhoto) => {
    if (!window.confirm('¿Eliminar esta foto? Esta acción no se puede deshacer.')) return;
    router.delete(`/mascotas/${pet.id}/fotos/${photo.id}`, {
      preserveScroll: true,
      onSuccess: () => setSelectedId(null),
    });
  };

  return (
    <div className="space-y-4">
      {selected ? (
        <figure className="overflow-hidden rounded-xl bg-surface-container-low">
          <img
            src={selected.url}
            alt={`Foto de ${pet.name}`}
            width={selected.width}
            height={selected.height}
            className="mx-auto max-h-[50vh] w-auto object-contain"
          />
          {canManage && (
            <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-surface-container-high/60 p-3">
              <span className="text-xs font-semibold text-on-surface-variant">
                {selected.is_primary ? 'Foto principal' : 'Foto secundaria'}
              </span>
              <div className="flex gap-2">
                {!selected.is_primary && (
                  <button
                    type="button"
                    onClick={() => makePrimary(selected)}
                    className="rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-primary hover:bg-surface-container-high"
                  >
                    Hacer principal
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(selected)}
                  className="rounded-lg bg-error-container px-3 py-1.5 text-xs font-semibold text-on-error-container"
                >
                  Eliminar
                </button>
              </div>
            </figcaption>
          )}
        </figure>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-surface-container-low p-10 text-on-surface-variant">
          <span className="material-symbols-outlined text-[40px]">photo_library</span>
          <p className="text-sm">{pet.name} todavía no tiene fotos.</p>
        </div>
      )}

      {photos.length > 1 && (
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {photos.map((photo) => (
            <li key={photo.id}>
              <button
                type="button"
                onClick={() => setSelectedId(photo.id)}
                aria-label={`Ver foto ${photo.id}${photo.is_primary ? ' (principal)' : ''}`}
                className={`relative block aspect-square w-full overflow-hidden rounded-lg ring-2 ${photo.id === selected?.id ? 'ring-primary' : 'ring-transparent hover:ring-surface-container-high'}`}
              >
                <img src={photo.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                {photo.is_primary && (
                  <span className="material-symbols-outlined absolute right-1 top-1 rounded-full bg-primary p-0.5 text-[14px] text-on-primary">star</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {canManage && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-container-high/60 pt-4">
          <p className="text-xs text-on-surface-variant">
            {photos.length} de {MAX_PHOTOS} fotos · JPG, PNG o WebP hasta 10 MB. Se guardan en WebP.
          </p>
          {canUpload ? (
            <label className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-on-primary ${uploading ? 'pointer-events-none opacity-60' : ''}`}>
              <span className="material-symbols-outlined text-[18px]">add_photo_alternate</span>
              <span>{uploading ? 'Subiendo…' : 'Agregar foto'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} className="sr-only" disabled={uploading} />
            </label>
          ) : (
            pet.status !== 'activo' && <p className="text-xs text-on-surface-variant">Solo se pueden agregar fotos a mascotas activas.</p>
          )}
        </div>
      )}
      {errors?.photo && <p className="text-sm font-semibold text-error">{errors.photo}</p>}
    </div>
  );
}
