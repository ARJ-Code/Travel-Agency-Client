import { FC, useState } from "react";
import { Image } from "../../types/api";
import UploadImage from "../UploadImage";

const logoImage = (value?: string | null, url?: string | null): Image | undefined =>
  value && url ? { id: value, name: "logo", url } : undefined;

// the logo of an agency as a form control: its value is the id of the image
// (from the image upload); url is the one of the current logo
const LogoUpload: FC<{
  value?: string | null;
  onChange?: (id?: string) => void;
  url?: string | null;
  disabled?: boolean;
}> = ({ value, onChange, url, disabled }) => {
  const [image, setImage] = useState<Image | undefined>(logoImage(value, url));

  // the form set another value (another agency, a reset): show its logo
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    if (value !== image?.id) setImage(logoImage(value, url));
  }

  if (disabled)
    return url ? <img className="agency-logo-preview" src={url} alt="" /> : <span>—</span>;

  return (
    <UploadImage
      image={image}
      setImage={(img) => {
        setImage(img);
        onChange?.(img?.id);
      }}
    />
  );
};

export default LogoUpload;
