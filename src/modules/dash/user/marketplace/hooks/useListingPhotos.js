import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { makePhotoId, revokeIfBlob, screenPhotoFiles } from '../utils/listingPhotos';
import { MAX_FILE_MB, MAX_PHOTOS } from '../constant/constants';
import { uiText } from '@/i18n';

const photoMessage = (message) => {
  if (message === `You can upload up to ${MAX_PHOTOS} photos`) {
    return uiText('dash.marketplace.photosMax', { max: MAX_PHOTOS });
  }
  const type = /^(.+): use JPG, PNG, WebP, or GIF$/.exec(message);
  if (type) return uiText('dash.marketplace.photoType', { name: type[1] });
  const size = new RegExp(`^(.+): max ${MAX_FILE_MB}MB per file$`).exec(message);
  if (size) return uiText('dash.marketplace.photoSize', { name: size[1], mb: MAX_FILE_MB });
  const left = /^Only (\d+) more photo\(s\) can be added$/.exec(message);
  if (left) return uiText('dash.marketplace.photosRemaining', { count: left[1] });
  return message;
};

/** Photo list with blob previews for new files; previews are revoked on removal and unmount. */
export const useListingPhotos = ({ disabled }) => {
  const [photos, setPhotos] = useState([]);
  const photosRef = useRef([]);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((photo) => revokeIfBlob(photo.previewUrl));
    };
  }, []);

  const pickPhotos = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length || disabled) return;

    const { accepted, errors, limitNotice } = screenPhotoFiles(files, photos.length);
    errors.forEach((message) => toast.error(photoMessage(message)));
    if (limitNotice) toast(photoMessage(limitNotice));
    if (!accepted.length) return;

    setPhotos((prev) => [
      ...prev,
      ...accepted.map((file) => ({
        id: makePhotoId(),
        file,
        url: null,
        previewUrl: URL.createObjectURL(file),
        name: file.name,
      })),
    ]);
  };

  const removePhoto = (id) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      revokeIfBlob(target?.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  return { photos, setPhotos, pickPhotos, removePhoto };
};
