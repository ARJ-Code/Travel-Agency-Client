import { Form, Input, InputNumber, message } from "antd";
import { FC, useContext, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Filter } from "../../../types/odata";
import { excursionOffer, flightOffer, hotelOffer } from "../../../api/offers";
import RemoteSelect from "../../../common/RemoteSelect";
import { odataOptions } from "../../../common/odataOptions";
import { PackageFormType } from "../../../types/packages";
import { UserContext } from "../../../context/UserContext";
import { UserAgencyContext } from "../../../types/auth";
import FormModal from "../../../common/FormModal";
import { EntityFormProps } from "../../../common/CrudPage";
import { Offer } from "../../../types/offers";
import { dateFormat } from "../offers/offerRules";
import { offerDateLabels, onSaleFilter } from "../../../common/offers/functions";

export interface PackageFormData {
  name: string;
  discount: number;
  description: string;
  hotelOffers?: string[];
  excursionOffers?: string[];
  flightOffers?: string[];
}

export type PackageFormProps = EntityFormProps<
  PackageFormType,
  PackageFormData
>;

export const PackageForm: FC<PackageFormProps> = ({
  onCancel,
  values,
  open,
  onOk,
}) => {
  const { t } = useTranslation("agency");
  const [form] = Form.useForm<PackageFormData>();
  const { user } = useContext(UserContext);

  // catalogs searched in the server while typing: the future offers of the
  // agency of the user
  const agencyId = (user as UserAgencyContext).agencyId;
  const { hotelOfferOptions, excursionOfferOptions, flightOfferOptions } =
    useMemo(() => {
      const filter: Filter = {
        and: [{ agencyId: { eq: { type: "guid", value: agencyId } } }, onSaleFilter()],
      };

      const options = {
        select: ["id", "name", "startDate", "endDate", "saleUntil"],
        label: (offer: Offer) => {
          const dates = offerDateLabels(offer, dateFormat);
          return `${offer.name} · ${dates.start} – ${dates.end}`;
        },
        filter,
      };

      return {
        hotelOfferOptions: odataOptions(hotelOffer().get, options),
        excursionOfferOptions: odataOptions(excursionOffer().get, options),
        flightOfferOptions: odataOptions(flightOffer().get, options),
      };
    }, [agencyId]);

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    form.setFieldsValue(values ?? { discount: 0 });
  }, [open, form, values]);

  return (
    <FormModal
      open={open}
      title={values ? t("packageForm.editTitle") : t("packageForm.newTitle")}
      form={form}
      onCancel={onCancel}
      okText={values ? t("form.saveChanges") : t("packageForm.create")}
      size="lg"
      onFinish={async (values) => {
        if (
          (values.excursionOffers ?? []).length +
            (values.flightOffers ?? []).length +
            (values.hotelOffers ?? []).length ===
          0
        ) {
          message.error(t("packageForm.offerRequired"));
          return;
        }

        return onOk({
          name: values.name,
          description: values.description,
          discount: values.discount ?? 0,
          hotelOffers: values.hotelOffers ?? [],
          excursionOffers: values.excursionOffers ?? [],
          flightOffers: values.flightOffers ?? [],
        });
      }}
    >
      <Form.Item
        name="name"
        label={t("packageForm.name")}
        rules={[{ required: true, message: t("packageForm.nameRequired") }]}
      >
        <Input placeholder={t("packageForm.namePlaceholder")} />
      </Form.Item>

      <Form.Item
        name="discount"
        label={t("packageForm.discount")}
        rules={[
          {
            type: "number",
            min: 0,
            max: 100,
            message: t("packageForm.discountRange"),
          },
        ]}
      >
        <InputNumber
          placeholder={t("packageForm.discountPlaceholder")}
          precision={2}
          suffix="%"
          min={0}
          max={100}
        />
      </Form.Item>

      <Form.Item
        name="description"
        label={t("packageForm.description")}
        className="span-2"
        rules={[{ required: true, message: t("packageForm.descriptionRequired") }]}
      >
        <Input.TextArea
          rows={3}
          placeholder={t("packageForm.descriptionPlaceholder")}
        />
      </Form.Item>

      <Form.Item name="hotelOffers" label={t("packageForm.hotelOffers")} className="span-2">
        <RemoteSelect
          fetchOptions={hotelOfferOptions}
          mode="multiple"
          allowClear
          placeholder={t("packageForm.hotelOffersPlaceholder")}
        />
      </Form.Item>

      <Form.Item
        name="excursionOffers"
        label={t("packageForm.excursionOffers")}
        className="span-2"
      >
        <RemoteSelect
          fetchOptions={excursionOfferOptions}
          mode="multiple"
          allowClear
          placeholder={t("packageForm.excursionOffersPlaceholder")}
        />
      </Form.Item>

      <Form.Item name="flightOffers" label={t("packageForm.flightOffers")} className="span-2">
        <RemoteSelect
          fetchOptions={flightOfferOptions}
          mode="multiple"
          allowClear
          placeholder={t("packageForm.flightOffersPlaceholder")}
        />
      </Form.Item>
    </FormModal>
  );
};
