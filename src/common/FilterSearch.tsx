import { Drawer, Form, FormInstance } from "antd";
import { DefaultOptionType } from "antd/es/select";
import { CSSProperties, FC, useState } from "react";
import { SetURLSearchParams, useSearchParams } from "react-router";

import { useIsMobile } from "./responsive";
import DesktopFilterSearch from "./DesktopFilterSearch";
import FloatingButton from "./FloatingButton";
import { FilterOutlined } from "@ant-design/icons";
import MobileFilterSearch from "./MobileFilterSearch";
import { FetchOptions } from "./RemoteSelect";
import { useTranslation } from "react-i18next";

export interface FilterItem {
  // a catalog with more than a page searches in the server instead
  options?: DefaultOptionType[];
  fetchOptions?: FetchOptions;
  name: string;
  key: string;
  styles?: CSSProperties;
  search?: boolean;
}

export interface FilterSearchFormProps {
  form: FormInstance;
  searchParams: URLSearchParams;
  priceRange: number[];
  filterActive: boolean;
  setSearchParams: SetURLSearchParams;
  handleSliderChange: (value: number[]) => void;
  handleInputNumberChange: (index: number, value: number) => void;
  reset: () => void;
  setFilterActive: (value: boolean) => void;
}

export interface FilterSearchProps {
  filters: FilterItem[];
  loading: boolean;
  packageOrOffer?: boolean;
}

const FilterSearch: FC<FilterSearchProps> = ({
  filters,
  loading,
  packageOrOffer = false,
}) => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isSmallScreen = useIsMobile();
  const [showDrawer, setShowDrawer] = useState(false);

  const [form] = Form.useForm();

  // a link may come with a price range: start with it applied
  const urlMin = Number(searchParams.get("minPrice"));
  const urlMax = Number(searchParams.get("maxPrice"));
  const fromUrl = urlMin > 0 && urlMax > 0;

  const [priceRange, setPriceRangeState] = useState<number[]>(
    fromUrl ? [urlMin, urlMax] : [0, 100]
  );
  const [filterActive, setFilterActiveState] = useState<boolean>(fromUrl);

  const writePrice = (active: boolean, range: number[]) => {
    const params = Object.fromEntries(searchParams);
    if (active) {
      params["minPrice"] = range[0].toString();
      params["maxPrice"] = range[1].toString();
    } else {
      delete params["minPrice"];
      delete params["maxPrice"];
    }
    setSearchParams(params);
  };

  // the filter button applies the range or removes it
  const setFilterActive = (active: boolean) => {
    setFilterActiveState(active);
    writePrice(active, priceRange);
  };

  // moving the range takes it out until it is applied again
  const setPriceRange = (range: number[]) => {
    setPriceRangeState(range);
    if (filterActive) {
      setFilterActiveState(false);
      writePrice(false, range);
    }
  };

  const handleSliderChange = (value: number[]) => setPriceRange(value);

  const handleInputNumberChange = (index: number, value: number) => {
    const newPriceRange = [...priceRange];
    newPriceRange[index] = value;
    setPriceRange(newPriceRange);
  };

  const reset = () => {
    setSearchParams();
    form.resetFields();
    setFilterActiveState(false);
    setPriceRangeState([0, 100]);
  };

  if (isSmallScreen)
    return (
      <>
        <FloatingButton
          onClick={() => setShowDrawer(true)}
          icon={<FilterOutlined />}
        />
        <Drawer
          open={showDrawer}
          title={t("filters.title")}
          width="min(90vw, 400px)"
          closable
          onClose={() => setShowDrawer(false)}
        >
          <MobileFilterSearch
            loading={loading}
            filters={filters}
            packageOrOffer={packageOrOffer}
            formProps={{
              handleInputNumberChange,
              handleSliderChange,
              searchParams,
              setFilterActive,
              setSearchParams,
              priceRange,
              form,
              filterActive,
              reset,
            }}
          />
        </Drawer>
      </>
    );

  return (
    <DesktopFilterSearch
      loading={loading}
      filters={filters}
      packageOrOffer={packageOrOffer}
      formProps={{
        handleInputNumberChange,
        handleSliderChange,
        searchParams,
        setFilterActive,
        setSearchParams,
        priceRange,
        form,
        filterActive,
        reset,
      }}
    />
  );
};

export default FilterSearch;
