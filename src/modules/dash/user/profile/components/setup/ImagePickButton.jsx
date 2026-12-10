import { useRef } from 'react';
import { PROFILE_IMAGE_ACCEPT } from '../../constant/constants';

/** Button backed by a hidden image file input; calls `onPick(file)` once chosen. */
const ImagePickButton = ({ onPick, disabled, className, label, title, children }) => {
  const inputRef = useRef(null);

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => inputRef.current?.click()}
      aria-label={label}
      title={title}
      className={className}
    >
      <input
        ref={inputRef}
        type="file"
        accept={PROFILE_IMAGE_ACCEPT}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onPick?.(file);
        }}
      />
      {children}
    </button>
  );
};

export default ImagePickButton;
